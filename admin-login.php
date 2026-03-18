<?php
session_start();
require_once __DIR__ . "/coneção.php";

$email = $_POST['email'];
$senha = $_POST['senha'];

$stmt = $coneção->prepare("SELECT 1 FROM admins WHERE email = ? AND senha = ? LIMIT 1");
if (!$stmt) {
  http_response_code(500);
  die("Erro ao consultar admin.");
}
$stmt->bind_param("ss", $email, $senha);
$stmt->execute();
$stmt->store_result();
$ok = $stmt->num_rows > 0;
$stmt->close();

if ($ok) {
    $_SESSION['admin'] = $email;
    header("Location: admin.php");
    exit();
} else {
    echo "<script>alert('Login inválido'); window.location.href='admin-login.html';</script>";
}
?>