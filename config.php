<?php

$dbUserName = 'root';
$Host = 'localhost';
$dbUserPassword = '';
$dbName = 'meubanco';

$conect = new mysqli($Host, $dbUserName, $dbUserPassword, $dbName);

if ($conect->connect_errno) {
    http_response_code(500);
    die('Erro na conexão com o banco de dados.');
}

mysqli_set_charset($conect, 'utf8mb4');

// Função para verificar se conta já existe (email)
function verificarContaExistente(string $email, mysqli $coneção): bool {
    $stmt = $coneção->prepare("SELECT 1 FROM usuarios WHERE email = ? LIMIT 1");
    if (!$stmt) {
        http_response_code(500);
        die('Erro ao consultar conta existente.');
    }

    $stmt->bind_param("s", $email);
    $stmt->execute();
    $stmt->store_result();
    $existe = $stmt->num_rows > 0;
    $stmt->close();

    return $existe;
}

function buscarUsuarioPorEmail(string $email, mysqli $coneção): ?array {
    // usa a estrutura atual da tabela (id, email, nome, senha)
    $stmt = $coneção->prepare("SELECT id, email, nome, senha FROM usuarios WHERE email = ? LIMIT 1");
    if (!$stmt) {
        http_response_code(500);
        die('Erro ao consultar usuário.');
    }
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();
    $row = $result ? $result->fetch_assoc() : null;
    $stmt->close();
    return $row ?: null;
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $emailForm = isset($_POST['email']) ? trim((string)$_POST['email']) : '';
    $senhaForm = isset($_POST['senha']) ? (string)$_POST['senha'] : '';

    // Fluxo de CADASTRO (tem nome no POST)
    if (isset($_POST['nome'])) {
        $nomeForm = trim((string)$_POST['nome']);
        $telefoneForm = isset($_POST['telefone']) ? trim((string)$_POST['telefone']) : null; // ignorado no banco atual
        $enderecoForm = isset($_POST['endereco']) ? trim((string)$_POST['endereco']) : null; // ignorado no banco atual

        if ($emailForm === '' || $nomeForm === '' || $senhaForm === '') {
            header("Location: cadastro.html?erro=campos_obrigatorios");
            exit();
        }

        if (verificarContaExistente($emailForm, $conect)) {
            header("Location: cadastro.html?erro=email_existente");
            exit();
        }

        // usa o campo existente "senha" (sem hash) para bater com sua tabela atual
        $stmt = $conect->prepare("INSERT INTO usuarios (email, nome, senha) VALUES (?, ?, ?)");
        if (!$stmt) {
            http_response_code(500);
            die('Erro ao salvar cadastro.');
        }
        $stmt->bind_param("sss", $emailForm, $nomeForm, $senhaForm);

        if ($stmt->execute()) {
            $stmt->close();
            header("Location: login.html?cadastro=sucesso");
            exit();
        }

        $erro = $stmt->error;
        $stmt->close();
        http_response_code(500);
        die("Erro ao salvar cadastro: " . $erro);
    }

    // Fluxo de LOGIN
    if ($emailForm === '' || $senhaForm === '') {
        header("Location: login.html?erro=campos_obrigatorios");
        exit();
    }

    $usuario = buscarUsuarioPorEmail($emailForm, $conect);
    // compara com o campo "senha" atual (sem hash)
    if (!$usuario || (string)$usuario['senha'] !== $senhaForm) {
        header("Location: login.html?erro=credenciais_invalidas");
        exit();
    }

    // Login OK (sem sessão por enquanto; apenas redireciona)
    header("Location: index.html?login=sucesso");
    exit();
}

?>