document.addEventListener("DOMContentLoaded", function() {
    
    // --- 1. ANIMATION D'APPARITION AU DÉFILEMENT (SCROLL REVEAL) ---
    const elementsToReveal = document.querySelectorAll('.card, .alert-box, .section-title, .welcome-box');
    elementsToReveal.forEach(el => el.classList.add('reveal'));

    const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // L'animation ne se joue qu'une fois
            }
        });
    }, {
        threshold: 0.1 // Se déclenche quand 10% de l'élément est visible
    });

    elementsToReveal.forEach(el => revealOnScroll.observe(el));

    // --- 2. GESTION DU SUIVI DE COLIS (VIA FICHIER COLIS.TXT) ---
    const boutonRecherche = document.getElementById('bouton-recherche-colis') || document.getElementById('trackingBtn');
    const champSaisie = document.getElementById('num-colis-saisie') || document.getElementById('trackingInput');
    const zoneResultat = document.getElementById('statut-colis-resultat') || document.getElementById('trackingResult');

    // Fonction utilitaire pour animer la boîte de résultat
    function animerResultat(element, isError = false) {
        element.classList.remove('result-pop', 'shake-error');
        void element.offsetWidth; // Force le redémarrage de l'animation CSS
        element.classList.add(isError ? 'shake-error' : 'result-pop');
    }

    if (boutonRecherche && champSaisie && zoneResultat) {
        boutonRecherche.addEventListener('click', async () => {
            const saisie = champSaisie.value.trim().toUpperCase();
            zoneResultat.style.display = "block";
            
            if (!saisie) {
                zoneResultat.innerHTML = "<div style='padding: 10px; background: rgba(239, 68, 68, 0.15); border-left: 4px solid #ef4444; color: #fca5a5; border-radius: 6px;'>Veuillez entrer un numéro de suivi.</div>";
                animerResultat(zoneResultat, true);
                return;
            }

            // Petit indicateur de chargement animé
            zoneResultat.innerHTML = "<span style='color: #c084fc;'>⏳ Recherche en cours...</span>";

            try {
                const reponse = await fetch('./colis.txt');
                if (!reponse.ok) throw new Error("Fichier introuvable");
                
                const texte = await reponse.text();
                const lignes = texte.split('\n');
                let statutTrouve = null;

                for (let ligne of lignes) {
                    if (ligne.toUpperCase().startsWith(saisie)) {
                        statutTrouve = ligne.substring(ligne.indexOf(':') + 1).trim();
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
        });
    }

    // --- 3. GESTION DU FORMULAIRE DE DEVIS ---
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
                            
