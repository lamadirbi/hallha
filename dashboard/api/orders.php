<?php
require __DIR__ . '/_bootstrap.php';

const ORDER_STATUSES = ['new', 'progress', 'done', 'cancelled'];

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
require_auth();

if ($method === 'GET') {
    if (($_GET['action'] ?? '') === 'export') {
        $rows = $pdo->query('SELECT * FROM orders ORDER BY id DESC')->fetchAll();
        $out = array_map(static fn(array $r): array => [
            $r['id'], $r['created_at'], $r['name'], $r['phone'], $r['major'], $r['service'],
            $r['subject'], $r['due'], $r['source'], $r['details'], $r['price'], $r['status'], $r['notes'],
        ], $rows);
        csv_download(
            'hallha-orders-' . date('Y-m-d') . '.csv',
            ['ID', 'التاريخ', 'الاسم', 'الهاتف', 'التخصص', 'الخدمة', 'المادة', 'موعد التسليم', 'المصدر', 'التفاصيل', 'السعر', 'الحالة', 'ملاحظات'],
            $out
        );
    }
    $status = str_field($_GET, 'status', 16);
    $q = str_field($_GET, 'q', 80);
    $where = [];
    $params = [];
    if (in_array($status, ORDER_STATUSES, true)) {
        $where[] = 'status = ?';
        $params[] = $status;
    }
    if ($q !== '') {
        $where[] = '(name LIKE ? OR phone LIKE ? OR major LIKE ? OR service LIKE ? OR subject LIKE ? OR details LIKE ?)';
        $like = '%' . $q . '%';
        array_push($params, $like, $like, $like, $like, $like, $like);
    }
    $sql = 'SELECT * FROM orders' . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . ' ORDER BY id DESC LIMIT 1000';
    $st = $pdo->prepare($sql);
    $st->execute($params);
    json_out(['ok' => true, 'orders' => $st->fetchAll()]);
}

require_post();
check_origin();
$in = body_json();
$action = str_field($in, 'action', 24);

if ($action === 'save') {
    $id = (int)($in['id'] ?? 0);
    $status = str_field($in, 'status', 16);
    if (!in_array($status, ORDER_STATUSES, true)) {
        $status = 'new';
    }
    $f = [
        'name' => str_field($in, 'name', 120),
        'phone' => str_field($in, 'phone', 40),
        'major' => str_field($in, 'major', 120),
        'service' => str_field($in, 'service', 120),
        'subject' => str_field($in, 'subject', 160),
        'due' => str_field($in, 'due', 40),
        'source' => str_field($in, 'source', 80),
        'details' => str_field($in, 'details', 5000),
        'price' => num_field($in, 'price'),
        'status' => $status,
        'notes' => str_field($in, 'notes', 2000),
    ];
    if ($f['name'] === '') {
        fail('الاسم مطلوب.', 422);
    }
    if ($id > 0) {
        $st = $pdo->prepare('UPDATE orders SET name=?, phone=?, major=?, service=?, subject=?, due=?, source=?, details=?, price=?, status=?, notes=? WHERE id=?');
        $st->execute([$f['name'], $f['phone'], $f['major'], $f['service'], $f['subject'], $f['due'], $f['source'], $f['details'], $f['price'], $f['status'], $f['notes'], $id]);
    } else {
        $st = $pdo->prepare('INSERT INTO orders (created_at, name, phone, major, service, subject, due, source, details, price, status, notes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
        $st->execute([date('Y-m-d H:i:s'), $f['name'], $f['phone'], $f['major'], $f['service'], $f['subject'], $f['due'], $f['source'], $f['details'], $f['price'], $f['status'], $f['notes']]);
        $id = (int)$pdo->lastInsertId();
    }
    $st = $pdo->prepare('SELECT * FROM orders WHERE id = ?');
    $st->execute([$id]);
    json_out(['ok' => true, 'order' => $st->fetch()]);
}

if ($action === 'status') {
    $id = (int)($in['id'] ?? 0);
    $status = str_field($in, 'status', 16);
    if ($id <= 0 || !in_array($status, ORDER_STATUSES, true)) {
        fail('بيانات غير صحيحة.', 422);
    }
    $pdo->prepare('UPDATE orders SET status = ? WHERE id = ?')->execute([$status, $id]);
    json_out(['ok' => true]);
}

if ($action === 'delete') {
    $id = (int)($in['id'] ?? 0);
    if ($id <= 0) {
        fail('رقم غير صحيح.', 422);
    }
    $pdo->prepare('DELETE FROM orders WHERE id = ?')->execute([$id]);
    json_out(['ok' => true]);
}

fail('إجراء غير معروف.', 400);
