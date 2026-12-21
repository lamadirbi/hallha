<?php
declare(strict_types=1);

date_default_timezone_set('Asia/Hebron');
ini_set('display_errors', '0');

define('HALLHA_DATA_DIR', getenv('HALLHA_DATA_DIR') ?: '/www/wwwroot/hallha-data');
define('HALLHA_DB_FILE', HALLHA_DATA_DIR . '/hallha.sqlite');
define('HALLHA_ALLOWED_ORIGIN', getenv('HALLHA_ALLOWED_ORIGIN') ?: 'https://hallha.abrdns.com');

function json_out(mixed $data, int $code = 200): never
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $msg, int $code = 400): never
{
    json_out(['ok' => false, 'error' => $msg], $code);
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    if (!is_dir(HALLHA_DATA_DIR)) {
        mkdir(HALLHA_DATA_DIR, 0750, true);
    }
    $pdo = new PDO('sqlite:' . HALLHA_DB_FILE, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $pdo->exec('PRAGMA journal_mode = WAL');
    migrate($pdo);
    return $pdo;
}

function migrate(PDO $pdo): void
{
    $pdo->exec("CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL DEFAULT '',
        name TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        major TEXT NOT NULL DEFAULT '',
        service TEXT NOT NULL DEFAULT '',
        subject TEXT NOT NULL DEFAULT '',
        due TEXT NOT NULL DEFAULT '',
        source TEXT NOT NULL DEFAULT '',
        details TEXT NOT NULL DEFAULT '',
        price REAL NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'new',
        notes TEXT NOT NULL DEFAULT ''
    )");
    $pdo->exec("CREATE TABLE IF NOT EXISTS subscriptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL DEFAULT '',
        student TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        package TEXT NOT NULL DEFAULT '',
        price REAL NOT NULL DEFAULT 0,
        start_date TEXT NOT NULL DEFAULT '',
        renew_date TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'active',
        notes TEXT NOT NULL DEFAULT ''
    )");
    $pdo->exec("CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL DEFAULT '')");
    $pdo->exec("CREATE TABLE IF NOT EXISTS hits (ip TEXT NOT NULL, t INTEGER NOT NULL)");
}

function body_json(): array
{
    $raw = file_get_contents('php://input') ?: '';
    $d = json_decode($raw, true);
    return is_array($d) ? $d : [];
}

function str_field(array $src, string $key, int $max): string
{
    $v = isset($src[$key]) && is_scalar($src[$key]) ? (string)$src[$key] : '';
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', $v) ?? '';
    return mb_substr(trim($v), 0, $max);
}

function num_field(array $src, string $key): float
{
    $v = $src[$key] ?? 0;
    return is_numeric($v) ? max(0.0, round((float)$v, 2)) : 0.0;
}

function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $dir = HALLHA_DATA_DIR . '/sessions';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }
    if (is_dir($dir) && is_writable($dir)) {
        session_save_path($dir);
    }
    session_name('hallha_dash');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function is_authed(): bool
{
    start_session();
    return !empty($_SESSION['hallha_admin']);
}

function require_auth(): void
{
    if (!is_authed()) {
        fail('غير مصرّح — سجّل دخول أول.', 401);
    }
}

function require_post(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
        fail('Method not allowed', 405);
    }
}

function check_origin(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && $origin !== HALLHA_ALLOWED_ORIGIN) {
        fail('Origin غير مسموح.', 403);
    }
}

function get_setting(PDO $pdo, string $key): string
{
    $st = $pdo->prepare('SELECT v FROM settings WHERE k = ?');
    $st->execute([$key]);
    $v = $st->fetchColumn();
    return $v === false ? '' : (string)$v;
}

function set_setting(PDO $pdo, string $key, string $value): void
{
    $pdo->prepare('INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v')
        ->execute([$key, $value]);
}

function csv_download(string $filename, array $headers, array $rows): never
{
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    echo "\xEF\xBB\xBF";
    $out = fopen('php://output', 'w');
    fputcsv($out, $headers);
    foreach ($rows as $r) {
        fputcsv($out, $r);
    }
    fclose($out);
    exit;
}
