
document.addEventListener('DOMContentLoaded', () => {
    let vocesDisponibles = [];

    function cargarVocesEnSelectores() {
        // Intentamos obtener voces en español
        vocesDisponibles = window.speechSynthesis.getVoices().filter(voz => voz.lang.includes('es'));
        
        // Si el navegador aún no las tiene listas, esperamos 100ms y reintentamos
        if (vocesDisponibles.length === 0) {
            setTimeout(cargarVocesEnSelectores, 100);
            return;
        }

        const selectores = document.querySelectorAll('.selector-voz');
        
        // Debug en consola para que veas si encontró los selectores
        console.log(`Se encontraron ${selectores.length} selectores de voz.`);

        selectores.forEach(select => {
            const seleccionPrevia = select.value;
            select.innerHTML = ''; 
            
            vocesDisponibles.forEach((voz, i) => {
                const option = document.createElement('option');
                option.value = i;
                option.textContent = `${voz.name} (${voz.lang})`;
                select.appendChild(option);
            });

            if (seleccionPrevia) select.value = seleccionPrevia;
        });
    }

    // Evento para navegadores que cargan voces después
    window.speechSynthesis.onvoiceschanged = cargarVocesEnSelectores;

    // Primer intento de carga
    cargarVocesEnSelectores();

    // Hacemos la función leerReceta global para que el onclick del HTML la encuentre
    window.leerReceta = function(boton) {
        if (vocesDisponibles.length === 0) {
            cargarVocesEnSelectores();
        }

        if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
            window.speechSynthesis.pause();
            boton.innerHTML = "▶️ Reanudar lectura";
            boton.style.backgroundColor = "#f9a825";
            return;
        }

        if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
            boton.innerHTML = "⏸️ Pausar lectura";
            boton.style.backgroundColor = "#b71c1c";
            return;
        }

        const contenedor = boton.closest('.full-texto');
        const titulo = contenedor.querySelector('h2').innerText;
        const ingredientes = contenedor.querySelector('p:first-of-type').innerText;
        const pasos = contenedor.querySelector('p:last-of-type').innerText;
        
        const textoParaLeer = `Receta de ${titulo}. ${ingredientes}. Pasos a seguir: ${pasos}`;
        const mensaje = new SpeechSynthesisUtterance(textoParaLeer);

        const selector = contenedor.querySelector('.selector-voz');
        if (selector && vocesDisponibles[selector.value]) {
            mensaje.voice = vocesDisponibles[selector.value];
        }

        mensaje.lang = 'es-MX';
        mensaje.rate = 0.9;

        mensaje.onstart = () => {
            boton.innerHTML = "⏸️ Pausar lectura";
            boton.style.backgroundColor = "#b71c1c";
        };

        mensaje.onend = () => {
            boton.innerHTML = "🎙️ Escuchar receta completa";
            boton.style.backgroundColor = "#b71c1c";
        };

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(mensaje);
    };
});