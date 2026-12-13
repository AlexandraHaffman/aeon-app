if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js', {scope:'./', updateViaCache:'none'})
    .catch(() => console.warn('AEON работает онлайн. Повторите запуск при стабильном соединении.'))
}
