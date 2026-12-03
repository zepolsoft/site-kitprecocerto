// Desliga a contagem do Umami neste aparelho quando o endereço tiver ?ignorar=1 (para o dono do site não contar as próprias visitas)
try { if (/[?&]ignorar=1/.test(location.search)) localStorage.setItem("umami.disabled", "1"); } catch (e) {}
