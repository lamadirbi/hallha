<?php
require __DIR__ . '/_bootstrap.php';

const SUB_STATUSES = ['active', 'expired'];

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
require_auth();

if ($method === 'GET') {
    if (($_GET['action'] ?? '') === 'export') {
        $rows = $pdo->query('SELECT * FROM subscriptions ORDER BY id DESC')->fetchAll();
        $out = array_map(static fn(array $r): array => [
            $r['id'], $r['created_at'], $r['student'], $r['phone'], $r['package'],
            $r['price'], $r['start_date'], $r['renew_date'], $r['status'], $r['notes'],
        ], $rows);
        csv_download(
            'hallha-subscriptions-' . date('Y-m-d') . '.csv',
            ['ID', 'تاريخ الإضافة', 'الطالب', 'الهاتف', 'الباقة', 'السعر الشهري', 'تاريخ البداية', 'تاريخ التجديد', 'الحالة', 'ملاحظات'],
            $out
        );
    }
    $status = str_field($_GET, 'status', 16);
    $q = str_field($_GET, 'q', 80);
    $where = [];
    $params = [];
    if (in_array($status, SUB_STATUSES, true)) {
        $where[] = 'status = ?';
        $params[] = $status;
    }
    if ($q !== '') {
        $where[] = '(student LIKE ? OR phone LIKE ? OR package LIKE ? OR notes LIKE ?)';
        $like = '%' . $q . '%';
        array_push($params, $like, $like, $like, $like);
    }
    $sql = 'SELECT * FROM subscriptions' . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . ' ORDER BY id DESC LIMIT 1000';
    $st = $pdo->prepare($sql);
    $st->execute($params);
    json_out(['ok' => true, 'subscriptions' => $st->fetchAll()]);
}

require_post();
check_origin();
$in = body_json();
$action = str_field($in, 'action', 24);

if ($action === 'save') {
    $id = (int)($in['id'] ?? 0);
    $status = str_field($in, 'status', 16);
    if (!in_array($status, SUB_STATUSES, true)) {
        $status = 'active';
    }
    $f = [
        'student' => str_field($in, 'student', 120),
        'phone' => str_field($in, 'phone', 40),
        'package' => str_field($in, 'package', 120),
        'price' => num_field($in, 'price'),
        'start_date' => str_field($in, 'start_date', 20),
        'renew_date' => str_field($in, 'renew_date', 20),
        'status' => $status,
        'notes' => str_field($in, 'notes', 2000),
    ];
    if ($f['student'] === '' || $f['package'] === '') {
        fail('اسم الطالب والباقة مطلوبين.', 422);
    }
    if ($id > 0) {
        $st = $pdo->prepare('UPDATE subscriptions SET student=?, phone=?, package=?, price=?, start_date=?, renew_date=?, status=?, notes=? WHERE id=?');
        $st->execute([$f['student'], $f['phone'], $f['package'], $f['price'], $f['start_date'], $f['renew_date'], $f['status'], $f['notes'], $id]);
    } else {
        $st = $pdo->prepare('INSERT INTO subscriptions (created_at, student, phone, package, price, start_date, renew_date, status, notes) VALUES (?,?,?,?,?,?,?,?,?)');
        $st->execute([date('Y-m-d H:i:s'), $f['student'], $f['phone'], $f['package'], $f['price'], $f['start_date'], $f['renew_date'], $f['status'], $f['notes']]);
        $id = (int)$pdo->lastInsertId();
    }
    $st = $pdo->prepare('SELECT * FROM subscriptions WHERE id = ?');
    $st->execute([$id]);
    json_out(['ok' => true, 'subscription' => $st->fetch()]);
}

if ($action === 'status') {
    $id = (int)($in['id'] ?? 0);
    $status = str_field($in, 'status', 16);
    if ($id <= 0 || !in_array($status, SUB_STATUSES, true)) {
        fail('بيانات غير صحيحة.', 422);
    }
    $pdo->prepare('UPDATE subscriptions SET status = ? WHERE id = ?')->execute([$status, $id]);
    json_out(['ok' => true]);
}

if ($action === 'delete') {
    $id = (int)($in['id'] ?? 0);
    if ($id <= 0) {
        fail('رقم غير صحيح.', 422);
    }
    $pdo->prepare('DELETE FROM subscriptions WHERE id = ?')->execute([$id]);
    json_out(['ok' => true]);
}

fail('إجراء غير معروف.', 400);
