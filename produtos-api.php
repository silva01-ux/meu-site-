<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/db.php';
ensureProdutosTable($db);

$produtos = [];
$result = $db->query("SELECT id, nome, descricao, preco, categoria, imagem, acao FROM produtos ORDER BY categoria, nome");
if ($result) {
  while ($row = $result->fetch_assoc()) {
    $produtos[] = [
      'id' => (int)$row['id'],
      'nome' => (string)$row['nome'],
      'descricao' => (string)$row['descricao'],
      'preco' => (float)$row['preco'],
      'categoria' => (string)$row['categoria'],
      'imagem' => $row['imagem'] !== null ? (string)$row['imagem'] : null,
      'acao' => $row['acao'] !== null ? (string)$row['acao'] : 'auto',
    ];
  }
  $result->free();
}

echo json_encode([
  'ok' => true,
  'produtos' => $produtos,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

