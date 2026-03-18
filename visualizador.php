<?php
session_start();
if (!isset($_SESSION['admin'])) {
  header("Location: admin-login.html");
  exit();
}

require_once __DIR__ . "/db.php";
ensureProdutosTable($db);

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['delete_id'])) {
  $deleteId = (int)$_POST['delete_id'];
  $stmt = $db->prepare("DELETE FROM produtos WHERE id = ?");
  if ($stmt) {
    $stmt->bind_param("i", $deleteId);
    $stmt->execute();
    $stmt->close();
  }
  header("Location: visualizador.php?ok=removido");
  exit();
}

$sql = "SELECT id, nome, descricao, preco, categoria, imagem FROM produtos ORDER BY id DESC";
$resultado = $db->query($sql);
$ok = isset($_GET['ok']) ? (string)$_GET['ok'] : '';
?>

<!DOCTYPE html>
<html lang="pt-br">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Produtos - Admin</title>
  <link rel="stylesheet" href="styles.css">
  <link rel="stylesheet" href="admin.css">
</head>
<body class="theme-spacex admin-body">
  <div class="admin-wrap">
    <aside class="admin-card admin-sidebar">
      <div class="admin-brand">
        <img src="logo.png1.jpeg" alt="Master Burguer">
        <div>
          <strong>Produtos</strong>
          <div style="color:rgba(255,255,255,0.75); font-size:0.9rem;">Gerenciar</div>
        </div>
      </div>

      <div class="admin-actions">
        <a class="admin-btn secondary" href="admin.php">← Voltar ao painel</a>
        <a class="admin-btn secondary" href="cardapio.html" target="_blank" rel="noreferrer">🍔 Ver cardápio</a>
      </div>

      <?php if ($ok === 'removido') { ?>
        <div class="admin-alert" style="margin:14px 0 0;">✅ Produto removido.</div>
      <?php } ?>
    </aside>

    <main class="admin-card admin-main">
      <div class="admin-head">
        <div>
          <h2>Produtos cadastrados</h2>
          <div class="admin-sub">Remova itens e confira como ficará no cardápio.</div>
        </div>
      </div>

      <div style="padding: 16px 14px;">
        <table class="admin-table" aria-label="Tabela de produtos cadastrados">
          <thead>
            <tr>
              <th>ID</th>
              <th>Produto</th>
              <th>Categoria</th>
              <th>Preço</th>
              <th>Imagem</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            <?php if (!$resultado || $resultado->num_rows === 0) { ?>
              <tr><td colspan="6" style="color:rgba(255,255,255,0.75);">Nenhum produto cadastrado.</td></tr>
            <?php } else { ?>
              <?php while($produto = $resultado->fetch_assoc()) { ?>
                <tr>
                  <td><?php echo (int)$produto['id']; ?></td>
                  <td>
                    <strong><?php echo htmlspecialchars((string)$produto['nome']); ?></strong><br>
                    <span style="color:rgba(255,255,255,0.72); font-size:0.9rem;"><?php echo htmlspecialchars((string)$produto['descricao']); ?></span>
                  </td>
                  <td><span class="admin-pill"><?php echo htmlspecialchars((string)$produto['categoria']); ?></span></td>
                  <td>R$ <?php echo number_format((float)$produto['preco'], 2, ',', '.'); ?></td>
                  <td style="max-width:260px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                    <?php echo htmlspecialchars((string)$produto['imagem']); ?>
                  </td>
                  <td>
                    <form method="POST" style="display:inline;">
                      <input type="hidden" name="delete_id" value="<?php echo (int)$produto['id']; ?>">
                      <button class="admin-btn danger" type="submit" style="padding:10px 12px;" onclick="return confirm('Remover este produto?');">Remover</button>
                    </form>
                  </td>
                </tr>
              <?php } ?>
            <?php } ?>
          </tbody>
        </table>
      </div>
    </main>
  </div>
</body>
</html>