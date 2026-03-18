<?php
session_start();
if (!isset($_SESSION['admin'])) {
    header("Location: admin-login.html");
    exit();
}

require_once __DIR__ . "/db.php";
ensureProdutosTable($db);

$produtos = [];
$result = $db->query("SELECT id, nome, categoria, preco FROM produtos ORDER BY id DESC LIMIT 50");
if ($result) {
  while ($row = $result->fetch_assoc()) {
    $produtos[] = $row;
  }
  $result->free();
}

$ok = isset($_GET['ok']) ? (string)$_GET['ok'] : '';
$erro = isset($_GET['erro']) ? (string)$_GET['erro'] : '';
?>

<!DOCTYPE html>
<html lang="pt-br">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Painel Admin - Master Burguer</title>
  <link rel="stylesheet" href="styles.css">
  <link rel="stylesheet" href="admin.css">
</head>
<body class="theme-spacex admin-body">
  <div class="admin-wrap admin-wrap--solo">
    <main class="admin-card admin-main">
      <div class="admin-head">
        <div>
          <h2>Painel do Administrador</h2>
          <div class="admin-sub">Cadastre um produto rapidinho para a apresentação.</div>
        </div>
        <div class="admin-head-actions">
          <a class="admin-btn secondary" href="visualizador.php">📦 Ver produtos</a>
          <a class="admin-btn secondary" href="cardapio.html" target="_blank" rel="noreferrer">🍔 Cardápio</a>
          <a class="admin-btn danger" href="admin-logout.php">Sair</a>
        </div>
      </div>

      <?php if ($ok === 'produto_cadastrado') { ?>
        <div class="admin-alert">✅ Produto cadastrado com sucesso. Abra/atualize o cardápio para ver na hora.</div>
      <?php } ?>
      <?php if ($erro === 'campos_obrigatorios') { ?>
        <div class="admin-alert error">❌ Preencha todos os campos obrigatórios.</div>
      <?php } ?>

      <div class="admin-grid admin-grid--solo">
        <section class="admin-section">
          <h3>➕ Cadastrar produto</h3>
          <form class="admin-form" action="salvar-produto.php" method="POST">
            <div class="admin-field">
              <label for="nome">Nome *</label>
              <input id="nome" type="text" name="nome" required placeholder="Ex.: Master Burguer Cheddar">
            </div>

            <div class="admin-field">
              <label for="descricao">Descrição *</label>
              <textarea id="descricao" name="descricao" required placeholder="Descreva ingredientes / tamanho / etc."></textarea>
            </div>

            <div class="admin-row">
              <div class="admin-field">
                <label for="preco">Preço (R$) *</label>
                <input id="preco" type="number" step="0.01" min="0" name="preco" required placeholder="29.90">
              </div>
              <div class="admin-field">
                <label for="categoria">Categoria *</label>
                <select id="categoria" name="categoria" required>
                  <option value="Hambúrgueres">Hambúrgueres</option>
                  <option value="Bebidas">Bebidas</option>
                  <option value="Sobremesas">Sobremesas</option>
                </select>
              </div>
            </div>

            <div class="admin-field">
              <label for="imagem">Imagem (URL ou arquivo local opcional)</label>
              <input id="imagem" type="text" name="imagem" placeholder="https://... ou açai.webp">
            </div>

            <div class="admin-field">
              <label for="acao">Personalização/Ação *</label>
              <select id="acao" name="acao" required>
                <option value="auto">Auto (recomendado)</option>
                <option value="burger">Personalizar hambúrguer</option>
                <option value="refrigerante">Personalizar refrigerante</option>
                <option value="suco">Personalizar suco</option>
                <option value="molho">Personalizar molhos</option>
                <option value="add">Adicionar direto ao carrinho</option>
              </select>
            </div>

            <button class="btn btn-primary btn-full admin-submit" type="submit">Cadastrar</button>
          </form>
          <div class="admin-note">Se usar imagem local, coloque o arquivo dentro de `av2_iema/` e informe o nome (ex.: `burger.jpg`).</div>
          <div class="admin-note">Logado como: <strong><?php echo htmlspecialchars((string)$_SESSION['admin']); ?></strong></div>
        </section>
      </div>
    </main>
  </div>
</body>
</html>