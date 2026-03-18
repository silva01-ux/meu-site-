<?php
session_start();
require_once __DIR__ . "/db.php";
ensureProdutosTable($db);

if (!isset($_SESSION['admin'])) {
    header("Location: admin-login.html");
    exit();
}

$nome = isset($_POST['nome']) ? trim((string)$_POST['nome']) : '';
$descricao = isset($_POST['descricao']) ? trim((string)$_POST['descricao']) : '';
$preco = isset($_POST['preco']) ? (float)str_replace(',', '.', (string)$_POST['preco']) : 0.0;
$categoria = isset($_POST['categoria']) ? trim((string)$_POST['categoria']) : '';
$imagem = isset($_POST['imagem']) ? trim((string)$_POST['imagem']) : null;
$imagem = ($imagem !== null && $imagem !== '') ? $imagem : null;
$acao = isset($_POST['acao']) ? trim((string)$_POST['acao']) : 'auto';

if ($nome === '' || $descricao === '' || $categoria === '' || $preco <= 0) {
  header("Location: admin.php?erro=campos_obrigatorios");
  exit();
}

$stmt = $db->prepare("INSERT INTO produtos (nome, descricao, preco, categoria, imagem, acao) VALUES (?, ?, ?, ?, ?, ?)");
if (!$stmt) {
  http_response_code(500);
  die("Erro ao preparar cadastro de produto.");
}
$stmt->bind_param("ssdsss", $nome, $descricao, $preco, $categoria, $imagem, $acao);

if ($stmt->execute()) {
  $stmt->close();
  header("Location: admin.php?ok=produto_cadastrado");
  exit();
}

$erro = $stmt->error;
$stmt->close();
http_response_code(500);
die("Erro ao salvar produto: " . $erro);
?>