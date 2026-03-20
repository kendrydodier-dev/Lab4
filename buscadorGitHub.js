
document.addEventListener("DOMContentLoaded",function(){
    const usuarioBuscar = document.getElementById("usuario_Buscar");
    const botonBuscar = document.getElementById("boton_Buscar");

    botonBuscar.addEventListener("click",function(){
        const nombreUsuario = usuarioBuscar.value.trim();
        if(nombreUsuario){
            buscarPerfil(nombreUsuario);
            console.log("esta funcionando");
        };
    });

    usuarioBuscar.addEventListener("keypress",function(e){
        if(e.key === 'Enter'){
            const nombreUsuario = usuarioBuscar.value.trim();
            if(nombreUsuario){
                buscarPerfil(nombreUsuario);
            };
        };
    });

    async function buscarPerfil(nombreUsuario) {
      
        mostrarLoader(true);
        limpiarResultadosAnteriores();

        try {
            const [respuestaPerfil, respuestaRepo] = await Promise.all([
                fetch(`https://api.github.com/users/${nombreUsuario}`), 
                fetch(`https://api.github.com/users/${nombreUsuario}/repos?sort=updated&per_page=10`)
            ]);

            if(!respuestaPerfil.ok){
                if(respuestaPerfil.status === 404){
                    mostrarError("Usuario no encontrado en GitHub");
                } else {
                    mostrarError("Error en la peticion. Intente mas tarde");
                };
                return;
            }

            const perfilData = await respuestaPerfil.json();
            const reposData = await respuestaRepo.json();

            mostrarPerfil(perfilData);
            mostrarRepositorio(reposData);

        } catch (error) {
            console.error("Error:",error);
            mostrarError("Error de conexin. Verifica tu internet");
        } finally {
            mostrarLoader(false);
        }
    };

    function mostrarPerfil(perfil){
        const perfilContainer = document.getElementById("perfil_container");

        const perfilHTML = `
            <div class="perfil-card">
             <img src="${perfil.avatar_url}" alt="${perfil.login}" class="avatar">
             <h2>${perfil.name || perfil.login}</h2>
             <p class="bio">${perfil.bio || 'Sin biografía'}</p>
            
                <div class="estadisticas">
                    <div class="stat">
                        <strong>${perfil.public_repos}</strong>
                        <span>Repositorios</span>
                    </div>
                    <div class="stat">
                        <strong>${perfil.followers}</strong>
                        <span>Seguidores</span>
                    </div>
                    <div class="stat">
                        <strong>${perfil.following}</strong>
                        <span>Siguiendo</span>
                    </div>
                </div>
            
                <div class="perfil-detalles">
                      ${perfil.location ? `<p> ${perfil.location}</p>` : ''}
                      ${perfil.company ? `<p> ${perfil.company}</p>` : ''}
                      ${perfil.blog ? `<p> <a href="${perfil.blog}" target="_blank">${perfil.blog}</a></p>` : ''}
                <p> Se unió el ${new Date(perfil.created_at).toLocaleDateString()}</p>
                </div>
            
            <a href="${perfil.html_url}" target="_blank" class="btn-github">
                Ver perfil en GitHub
            </a>
        </div>
    `;
    perfilContainer.innerHTML = perfilHTML;
};

    function mostrarRepositorio(repos){
        const reposContainer = document.getElementById("repos_container");

        if(repos.length === 0){
            reposContainer.innerHTML = `<p>Este usuario no tiene repositorios</p>`;
            return;
        }

        const reposHTML = repos.map(repo => `
        <div class="repo-card">
            <h3>
                <a href="${repo.html_url}" target="_blank">${repo.name}</a>
            </h3>
            <p>${repo.description || 'Sin descripción'}</p>
            
            <div class="repo-details">
                ${repo.language ? `
                    <span class="repo-language">
                        <span class="language-color" style="background-color: ${getLenguajeColor(repo.language)}"></span>
                        ${repo.language}
                    </span>
                ` : ''}
                
                <span class="repo-stars"> ${repo.stargazers_count}</span>
                <span class="repo-forks"> ${repo.forks_count}</span>
            </div>
            
            <div class="repo-meta">
                <span>Actualizado: ${new Date(repo.updated_at).toLocaleDateString()}</span>
            </div>
        </div>
    `).join('');
    
    reposContainer.innerHTML = `
        <h3>Repositorios (${repos.length})</h3>
        <div class="repos-grid">
            ${reposHTML}
        </div>
    `;
    };

    function getLenguajeColor(lenguaje) {
    const colores = {
        'JavaScript': '#f1e05a',
        'Python': '#3572A5',
        'Java': '#b07219',
        'HTML': '#e34c26',
        'CSS': '#563d7c',
        'TypeScript': '#2b7489',
        'PHP': '#4F5D95'
    };
    return colores[lenguaje] || '#6e7681';
    };


    function mostrarLoader(mostrar) {
    const loader = document.getElementById('loader');
    loader.style.display = mostrar ? 'flex' : 'none';
    };

    function limpiarResultadosAnteriores() {
    document.getElementById('perfil_container').innerHTML = '';
    document.getElementById('repos_container').innerHTML = '';
    document.getElementById('error_container').innerHTML = '';
    };


    function mostrarError(mensaje) {
        const errorContainer = document.getElementById('error_container');
        errorContainer.innerHTML = `
        <div class="error-message">
            <p>❌ ${mensaje}</p>
        </div>
    `;};

    
});