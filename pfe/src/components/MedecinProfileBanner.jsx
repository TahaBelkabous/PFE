import { hasMedecinProfile, isMedecin } from '../utils/roles';

const MedecinProfileBanner = ({ user }) => {
  if (!isMedecin(user?.role) || hasMedecinProfile(user)) {
    return null;
  }

  return (
    <div className="alert alert-warn" role="status">
      Votre compte médecin n’est pas lié à une fiche médecin. Contactez l’administrateur pour associer votre profil.
    </div>
  );
};

export default MedecinProfileBanner;
