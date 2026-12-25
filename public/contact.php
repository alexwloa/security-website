<?php
// Sends the contact form by email. Address settings are in contact-config.php.
declare(strict_types=1);

const RECIPIENTS = ['team' => 'Gesamtes Team', 'calum' => 'Calum Mackay', 'craig' => 'Craig Breen', 'daniel' => 'Daniel Rückert', 'reece' => 'Reece Munro'];
const TEXTS = [
    'de' => [
        'sent' => 'Vielen Dank. Ihre Nachricht ist bei uns eingegangen, wir melden uns bei Ihnen.',
        'invalid' => 'Bitte prüfen Sie Name, E-Mail-Adresse und Nachricht.',
        'failed' => 'Die Nachricht konnte nicht gesendet werden. Bitte rufen Sie uns an oder schreiben Sie uns eine E-Mail.',
    ],
    'en' => [
        'sent' => 'Thank you. We have received your message and will get back to you.',
        'invalid' => 'Please check your name, email address and message.',
        'failed' => 'Your message could not be sent. Please call us or send us an email.',
    ],
];

function respond(int $status, string $message): never
{
    http_response_code($status);
    header('Content-Type: text/plain; charset=utf-8');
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

$text = TEXTS[($_POST['lang'] ?? '') === 'en' ? 'en' : 'de'];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, $text['failed']);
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

$config = require __DIR__ . '/contact-config.php';
if (!filter_var($config['to'], FILTER_VALIDATE_EMAIL) || !filter_var($config['from'], FILTER_VALIDATE_EMAIL)) {
    error_log('contact.php: set "to" and "from" in contact-config.php');
    respond(500, $text['failed']);
}

$body = implode("\n", [
    "Anfrage an: $recipient",
    "Name: $name",
    'Firma: ' . field('company', 100),
    "E-Mail: $email",
    'Telefon: ' . field('phone', 40),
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
$subject = '=?UTF-8?B?' . base64_encode('Anfrage über die Website') . '?=';

if (!mail($config['to'], $subject, chunk_split(base64_encode($body)), $headers)) {
    error_log('contact.php: mail() failed');
    respond(500, $text['failed']);
}
respond(201, $text['sent']);
