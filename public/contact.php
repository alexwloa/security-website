<?php
// Sends the contact form by email. Copy contact-config.example.php to contact-config.php and fill in the addresses.
declare(strict_types=1);

const RECIPIENTS = ['team' => 'Whole team', 'calum' => 'Calum Mackay', 'craig' => 'Craig Breen', 'daniel' => 'Daniel Rückert', 'reece' => 'Reece Munro'];
const MAX_PER_VISITOR = 5; // per hour
const MAX_IN_TOTAL = 60; // per hour
const TEXTS = [
    'de' => [
        'sent' => 'Vielen Dank. Ihre Nachricht ist bei uns eingegangen, wir melden uns bei Ihnen.',
        'invalid' => 'Bitte prüfen Sie Name, E-Mail-Adresse und Nachricht.',
        'busy' => 'Es gab zu viele Anfragen in kurzer Zeit. Bitte rufen Sie uns an oder versuchen Sie es später noch einmal.',
        'failed' => 'Die Nachricht konnte nicht gesendet werden. Bitte rufen Sie uns an oder schreiben Sie uns eine E-Mail.',
    ],
    'en' => [
        'sent' => 'Thank you. We have received your message and will get back to you.',
        'invalid' => 'Please check your name, email address and message.',
        'busy' => 'There were too many enquiries in a short time. Please call us or try again later.',
        'failed' => 'Your message could not be sent. Please call us or send us an email.',
    ],
];

function respond(int $status, string $message): never
{
    http_response_code($status);
    header('Content-Type: text/plain; charset=utf-8');
    header('Cache-Control: no-store');
    exit($message);
}

function field(string $name, int $max, bool $multiline = false): string
{
    $value = $_POST[$name] ?? '';
    if (!is_string($value) || !preg_match('//u', $value)) {
        return '';
    }
    // Line breaks in single-line fields could smuggle in extra mail headers.
    $value = preg_replace($multiline ? '/[^\P{C}\n\t]/u' : '/\p{C}/u', '', str_replace("\r\n", "\n", $value));
    return preg_match('/^.{0,' . $max . '}/us', trim($value), $match) ? $match[0] : '';
}

// Keeps bots from flooding the mailbox. Stores only a hash of the IP address, for one hour.
function tooMany(string $visitor): bool
{
    $path = sys_get_temp_dir() . '/contact-form-' . md5(__DIR__);
    $lock = fopen("$path.lock", 'c');
    if (!$lock || !flock($lock, LOCK_EX)) {
        // A real enquiry matters more than the limit.
        error_log('contact.php: the request limit is not working, temp folder not writable');
        return false;
    }
    $visitor = hash('sha256', __DIR__ . $visitor);
    $stored = is_file("$path.json") ? json_decode(file_get_contents("$path.json"), true) : null;
    $recent = array_values(array_filter($stored ?? [], fn($entry) => $entry['time'] > time() - 3600));
    $own = array_filter($recent, fn($entry) => $entry['visitor'] === $visitor);
    $blocked = count($own) >= MAX_PER_VISITOR || count($recent) >= MAX_IN_TOTAL;
    if (!$blocked) {
        $recent[] = ['visitor' => $visitor, 'time' => time()];
    }
    file_put_contents("$path.json", json_encode($recent));
    fclose($lock);
    return $blocked;
}

$text = TEXTS[($_POST['lang'] ?? '') === 'de' ? 'de' : 'en'];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, $text['failed']);
}
// Browsers say where a request comes from; other websites may not use this form.
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'same-origin') {
    respond(403, $text['failed']);
}
// People never see this field; bots fill it in and are told everything went fine.
if (field('website', 200) !== '') {
    respond(201, $text['sent']);
}

$name = field('name', 100);
$email = filter_var(field('email', 200), FILTER_VALIDATE_EMAIL);
$message = field('message', 5000, true);
$recipient = RECIPIENTS[field('recipient', 20)] ?? null;
if ($name === '' || $email === false || strlen($message) < 10 || $recipient === null) {
    respond(422, $text['invalid']);
}

$configFile = __DIR__ . '/contact-config.php';
$config = is_file($configFile) ? require $configFile : [];
if (!filter_var($config['to'] ?? '', FILTER_VALIDATE_EMAIL) || !filter_var($config['from'] ?? '', FILTER_VALIDATE_EMAIL)) {
    error_log('contact.php: set "to" and "from" in contact-config.php');
    respond(500, $text['failed']);
}

if (tooMany($_SERVER['REMOTE_ADDR'])) {
    respond(429, $text['busy']);
}

$body = implode("\n", [
    "Enquiry for: $recipient",
    "Name: $name",
    'Company: ' . field('company', 100),
    "Email: $email",
    'Phone: ' . field('phone', 40),
    '',
    $message,
]);
$headers = [
    'From' => $config['from'],
    'Reply-To' => $email,
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=utf-8',
    'Content-Transfer-Encoding' => 'base64',
];
$subject = '=?UTF-8?B?' . base64_encode('Enquiry from the website') . '?=';

if (!mail($config['to'], $subject, chunk_split(base64_encode($body)), $headers)) {
    error_log('contact.php: mail() failed');
    respond(500, $text['failed']);
}
respond(201, $text['sent']);
