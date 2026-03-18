<?php
declare(strict_types=1);

mysqli_report(MYSQLI_REPORT_OFF);

$DB_HOST = 'localhost';
$DB_USER = 'root';
$DB_PASS = '';
$DB_NAME = 'meubanco';

$db = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);

if ($db->connect_errno) {
  http_response_code(500);
  die('Erro na conexão com o banco de dados.');
}

$db->set_charset('utf8mb4');

function ensureProdutosTable(mysqli $db): void {
  $sql = "CREATE TABLE IF NOT EXISTS produtos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(191) NOT NULL,
    descricao TEXT NOT NULL,
    preco DECIMAL(10,2) NOT NULL,
    categoria VARCHAR(80) NOT NULL,
    imagem VARCHAR(500) NULL,
    acao VARCHAR(40) NULL,
    ativo TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";

  if (!$db->query($sql)) {
    http_response_code(500);
    die('Erro ao preparar tabela de produtos.');
  }

  // Se a tabela já existia, garante as colunas novas sem quebrar.
  ensureProdutosColumns($db, [
    ['nome' => 'imagem', 'ddl' => "ALTER TABLE produtos ADD COLUMN imagem VARCHAR(500) NULL"],
    ['nome' => 'acao', 'ddl' => "ALTER TABLE produtos ADD COLUMN acao VARCHAR(40) NULL"],
    ['nome' => 'ativo', 'ddl' => "ALTER TABLE produtos ADD COLUMN ativo TINYINT(1) NOT NULL DEFAULT 1"],
    ['nome' => 'created_at', 'ddl' => "ALTER TABLE produtos ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP"],
  ]);
}

function ensureProdutosColumns(mysqli $db, array $columns): void {
  $dbName = (string)$db->query("SELECT DATABASE()")->fetch_row()[0];

  foreach ($columns as $col) {
    $name = (string)$col['nome'];
    $ddl = (string)$col['ddl'];

    $stmt = $db->prepare(
      "SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'produtos' AND COLUMN_NAME = ? LIMIT 1"
    );
    if (!$stmt) {
      continue;
    }
    $stmt->bind_param("ss", $dbName, $name);
    $stmt->execute();
    $stmt->store_result();
    $exists = $stmt->num_rows > 0;
    $stmt->close();

    if (!$exists) {
      // Melhor esforço: se falhar, só não adiciona a coluna.
      @$db->query($ddl);
    }
  }
}

