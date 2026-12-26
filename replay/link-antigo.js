// Esta era a página do modo avançado. Os links que já andam por aí (#s=…, #evento=…, ?e=…) abrem lá, como sempre abriram.
// As telas daqui usam #/…, que nenhum link antigo usa. Guião clássico no <head>: desvia antes do primeiro desenho.
if (/^#[^/]/.test(location.hash) || /[?&](e|s|evento)=/.test(location.search)) {
  location.replace('avancado.html' + location.search + location.hash);
}
