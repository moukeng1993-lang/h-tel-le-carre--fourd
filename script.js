// 1. Dictionnaire des tarifs par nuit (en FCFA)
const tarifsChambres = {
    "Chambre Standard": 50000,
    "Chambre Deluxe": 85000,
    "Suite Présidentielle": 150000
};

// 2. Sélection automatique de la chambre depuis les cartes
function selectRoom(roomName) {
    const selectElement = document.getElementById('chambre');
    selectElement.value = roomName;
    
    // Défilement fluide vers le formulaire de réservation
    document.getElementById('reservation').scrollIntoView({ behavior: 'smooth' });
    calculerTotal();
}

// 3. Empêcher de choisir une date passée
window.addEventListener('DOMContentLoaded', () => {
    const aujourdhui = new Date().toISOString().split('T')[0];
    document.getElementById('arrivee').setAttribute('min', aujourdhui);
    document.getElementById('depart').setAttribute('min', aujourdhui);
});

// 4. Calculer le nombre de nuits et le montant total
function calculerTotal() {
    const chambre = document.getElementById('chambre').value;
    const arrivee = new Date(document.getElementById('arrivee').value);
    const depart = new Date(document.getElementById('depart').value);

    // Vérifier que les deux dates sont valides et que le départ est après l'arrivée
    if (!isNaN(arrivee) && !isNaN(depart) && depart > arrivee) {
        const differenceTemps = depart - arrivee;
        const nombreNuits = Math.ceil(differenceTemps / (1000 * 60 * 60 * 24));
        const prixTotal = nombreNuits * tarifsChambres[chambre];
        
        return { nuits: nombreNuits, total: prixTotal };
    }
    return null;
}

// 5. Validation et soumission du formulaire
document.getElementById('bookingForm').addEventListener('submit', function(e) {
    e.preventDefault(); // Empêche le rechargement de la page

    const nom = document.getElementById('nom').value.trim();
    const telephone = document.getElementById('telephone').value.trim();
    const chambre = document.getElementById('chambre').value;
    const arriveeStr = document.getElementById('arrivee').value;
    const departStr = document.getElementById('depart').value;
    const msgDiv = document.getElementById('confirmation-msg');

    const calcul = calculerTotal();

    // Vérification de cohérence des dates
    if (!calcul) {
        msgDiv.style.display = 'block';
        msgDiv.style.background = '#e74c3c'; // Rouge erreur
        msgDiv.innerHTML = `Erreur : La date de départ doit être postérieure à la date d'arrivée.`;
        return;
    }

    // Création de l'objet réservation
    const nouvelleReservation = {
        id: Date.now(),
        client: nom,
        telephone: telephone,
        chambre: chambre,
        arrivee: arriveeStr,
        depart: departStr,
        nuits: calcul.nuits,
        montantTotal: calcul.total
    };

    // Sauvegarde dans le navigateur (localStorage)
    let reservations = JSON.parse(localStorage.getItem('hotel le carre-fourd_reservations')) || [];
    reservations.push(nouvelleReservation);
    localStorage.setItem('hotel le carre-fourd_reservations', JSON.stringify(reservations));

    // Affichage du message de confirmation détaillé
    msgDiv.style.display = 'block';
    msgDiv.style.background = '#27ae60'; // Vert succès
    msgDiv.innerHTML = `
        <strong>Réservation confirmée à l'Hôtel le carre-fourd !</strong><br>
        Client : ${nom} (${telephone})<br>
        Hébergement : ${chambre} (${calcul.nuits} nuit(s))<br>
        Séjour : du ${arriveeStr} au ${departStr}<br>
        <strong>Total à régler : ${calcul.total.toLocaleString('fr-FR')} FCFA</strong>
    `;

    // Réinitialisation du formulaire
    this.reset();
});