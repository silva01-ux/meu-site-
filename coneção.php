<?php
$host = "localhost";
$usuario = "root";
$senha = "";
$banco = "meubanco";

$coneção = new mysqli($host, $usuario, $senha, $banco);

if ($coneção->connect_error) {
    die("Erro na conexão: " . $coneção->connect_error);
}
?>