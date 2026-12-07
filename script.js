document.addEventListener("DOMContentLoaded", function() {
    
    // --- 1. ANIMATION D'APPARITION AU DÉFILEMENT ---
    const elementsToReveal = document.querySelectorAll('.card, .alert-box, .section-title, .welcome-box, footer');
    elementsToReveal.forEach(el => el.classList.add('reveal'));

    const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    elementsToReveal.forEach(el => revealOnScroll.observe(el));

    // --- 2. SUIVI DE COLIS VIA COLIS.TXT ---
    const boutonRecherche = document.getElementById('bouton-recherche-colis');
    const champSaisie = document.getElementById('num-colis-saisie');
    const zoneResultat = document.getElementById('statut-colis-resultat');

    function animerResultat(element, isError = false) {
        element.classList.remove('result-pop', 'shake-error');
        void element.offsetWidth;
        element.classList.add(isError ? 'shake-error' : 'result-pop');
    }

    async function rechercherColis() {
        const saisie = champSaisie.value.trim().toUpperCase();
        
        if (!saisie) {
            zoneResultat.innerHTML = "<div style='padding: 10px; background: rgba(239, 68, 68, 0.15); border-left: 4px solid #ef4444; color: #fca5a5; border-radius: 6px;'>Veuillez entrer un numéro de suivi.</div>";
            animerResultat(zoneResultat, true);
            return;
        }

        zoneResultat.innerHTML = "<span style='color: #c084fc;'>⏳ Recherche en cours...</span>";

        try {
            // Ajout d'un paramètre anti-cache pour toujours lire le colis.txt le plus récent
            const reponse = await fetch(`./colis.txt?t=${Date.now()}`);
            if (!reponse.ok) throw new Error("Fichier introuvable");
            
            const texte = await reponse.text();
            const lignes = texte.split('\n');
            let statutTrouve = null;

            for (let ligne of lignes) {
                if (!ligne.includes(':')) continue;
                const indexDeuxPoints = ligne.indexOf(':');
                const codeLigne = ligne.substring(0, indexDeuxPoints).trim().toUpperCase();
                
                if (codeLigne === saisie) {
                    statutTrouve = ligne.substring(indexDeuxPoints + 1).trim();
                    break;
                }
            }

            if (statutTrouve) {
                if (statutTrouve.toUpperCase().includes('REJETÉ')) {
                    zoneResultat.innerHTML = `<div style='padding: 12px; background: rgba(239, 68, 68, 0.15); border-left: 4px solid #ef4444; color: #fca5a5; border-radius: 6px;'>⚠️ ${statutTrouve}</div>`;
                    animerResultat(zoneResultat, true);
                } else {
                    zoneResultat.innerHTML = `<div style='padding: 12px; background: rgba(56, 189, 248, 0.15); border-left: 4px solid #38bdf8; color: #bae6fd; border-radius: 6px;'>🟢 <strong>Statut :</strong> ${statutTrouve}</div>`;
                    animerResultat(zoneResultat, false);
                }
            } else {
                zoneResultat.innerHTML = `<div style='padding: 12px; background: rgba(234, 88, 12, 0.15); border-left: 4px solid #ea580c; color: #fdba74; border-radius: 6px;'>❌ Aucun colis trouvé avec le numéro <strong>${saisie}</strong>.</div>`;
                animerResultat(zoneResultat, true);
            }

        } catch (err) {
            zoneResultat.innerHTML = "<div style='padding: 10px; color: #ef4444;'>Erreur lors de la lecture des données. Réessayez.</div>";
            animerResultat(zoneResultat, true);
            console.error(err);
        }
    }

    if (boutonRecherche && champSaisie && zoneResultat) {
        boutonRecherche.addEventListener('click', rechercherColis);
        // Permet aussi de valider en appuyant sur la touche Entrée du clavier
        champSaisie.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') rechercherColis();
        });
    }

    // --- 3. FORMULAIRE DE DEVIS ---
    const devisForm = document.getElementById("devisForm");
    if (devisForm) {
        devisForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const nom = this.querySelector('input[placeholder="Nom complet"]').value;
            const telephone = this.querySelector('input[placeholder="Téléphone"]').value;
            const email = this.querySelector('input[type="email"]').value;
            const pays = this.querySelector('input[placeholder="Pays"]').value;
            const ville = this.querySelector('input[placeholder="Ville"]').value;
            const transport = this.querySelector("select").value;
            const description = this.querySelector("textarea").value;

            const sujet = encodeURIComponent("Demande de devis - Dino Excel");
            const corps = encodeURIComponent(`Nom : ${nom}\nTéléphone : ${telephone}\nEmail : ${email}\nPays : ${pays}\nVille : ${ville}\nTransport : ${transport}\n\nDescription :\n${description}`);

            window.location.href = `mailto:Chamsoudineboubacar172@gmail.com?subject=${sujet}&body=${corps}`;
        });
    }
});
                                   
