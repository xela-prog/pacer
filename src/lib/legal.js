// The privacy policy and terms, in French and English. French comes first (Quebec).
// Shown publicly in both documents:
export const OWNER = 'Pierre-Alexandre M. Fignole';
export const CONTACT_EMAIL = 'pamfignole07@gmail.com';

// Opens the reading popup from anywhere in the app. components/LegalHost.js shows it.
export const openLegal = () => dispatchEvent(new CustomEvent('pacer-legal'));

// Each document is a list of [heading, paragraphs]. A paragraph that is a list becomes bullets.
export const LEGAL = {
  fr: {
    title: 'Conditions et confidentialité',
    updated: 'Dernière mise à jour : 24 décembre 2026',
    privacy: ['Politique de confidentialité', [
      ['Responsable', [`Pacer est un projet étudiant. La personne responsable de la protection des renseignements personnels est ${OWNER}, créateur de Pacer : ${CONTACT_EMAIL}.`]],
      ['Ce que Pacer recueille', [[
        'Votre courriel, votre nom complet, votre nom d’utilisateur et, si vous le donnez, votre école.',
        'Votre mot de passe, conservé sous forme chiffrée irréversible par notre fournisseur. Nous ne pouvons pas le lire.',
        'Vos cours, sujets et niveaux de confiance, vos examens et tests, votre horaire (cours, quarts de travail), vos jours de congé, vos séances d’étude et vos réglages.'
      ]]],
      ['Pourquoi', ['Uniquement pour créer votre compte et planifier votre étude. Nous ne vendons pas vos renseignements, il n’y a pas de publicité et aucun suivi publicitaire ou statistique.']],
      ['Fournisseurs et lieu', ['Ces services traitent des données pour faire fonctionner Pacer, possiblement à l’extérieur du Québec :', [
        'Supabase : comptes, base de données et envoi des courriels de réinitialisation (parfois par un service d’envoi).',
        'Vercel : hébergement du site. Il reçoit votre adresse IP quand la page se charge.'
      ]]],
      ['Dans votre navigateur', ['Pacer garde votre connexion, le choix du thème et la minuterie en cours. Ce stockage est nécessaire au fonctionnement. Les notifications sont affichées par votre navigateur seulement si vous les acceptez.']],
      ['Durée de conservation', ['Jusqu’à ce que vous supprimiez votre compte (Compte, puis Supprimer le compte). Des copies de sauvegarde chez nos fournisseurs peuvent subsister un certain temps.']],
      ['Vos droits', ['Vous pouvez demander à consulter, corriger, obtenir une copie ou supprimer vos renseignements, et retirer votre consentement. Écrivez à l’adresse ci-dessus. Vous pouvez aussi porter plainte à la Commission d’accès à l’information du Québec.']],
      ['Sécurité', ['Chaque compte n’a accès qu’à ses propres données et la connexion au site est chiffrée. Aucun système n’est parfaitement sûr. En cas d’incident présentant un risque sérieux, nous vous aviserons.']],
      ['Âge', ['Il faut avoir au moins 14 ans pour utiliser Pacer.']],
      ['Changements', ['Nous annoncerons dans l’application tout changement important à cette politique.']]
    ]],
    terms: ['Conditions d’utilisation', [
      ['Le service', ['Pacer est un planificateur d’étude gratuit, créé comme projet étudiant et offert tel quel. Il peut changer, tomber en panne ou cesser d’exister.']],
      ['Vos examens restent votre responsabilité', ['Ne comptez pas sur Pacer comme seul rappel. Vérifiez les dates auprès de votre école. Pacer ne garantit aucun résultat scolaire.']],
      ['Votre compte', ['Vous devez avoir au moins 14 ans, donner un courriel qui vous appartient et garder votre mot de passe secret.']],
      ['Usage acceptable', ['N’essayez pas d’accéder aux données d’autres personnes, de surcharger ou d’endommager le service, ni de l’utiliser à des fins illégales. Un compte qui le fait peut être fermé.']],
      ['Votre contenu', ['Ce que vous inscrivez vous appartient. Pacer l’utilise seulement pour vous offrir le service.']],
      ['Responsabilité', ['Dans la mesure permise par la loi, nous ne sommes pas responsables des pertes liées à l’utilisation de Pacer. Rien ici ne limite les droits que la loi québécoise vous accorde, notamment comme consommateur.']],
      ['Fin', ['Vous pouvez supprimer votre compte en tout temps.']],
      ['Droit applicable', ['Les lois du Québec et du Canada s’appliquent.']],
      ['Contact', [`${OWNER} : ${CONTACT_EMAIL}`]]
    ]]
  },
  en: {
    title: 'Terms and privacy',
    updated: 'Last updated: December 24, 2026',
    privacy: ['Privacy policy', [
      ['Who is responsible', [`Pacer is a student project. The person in charge of the protection of personal information is ${OWNER}, creator of Pacer: ${CONTACT_EMAIL}.`]],
      ['What Pacer collects', [[
        'Your email, full name, username and, if you give it, your school.',
        'Your password, stored by our provider as a one-way hash. We cannot read it.',
        'Your courses, topics and comfort levels, exams and tests, schedule (classes, work shifts), days off, study sessions and settings.'
      ]]],
      ['Why', ['Only to run your account and plan your studying. We do not sell your information, and there are no ads and no advertising or analytics tracking.']],
      ['Providers and location', ['These services process data so Pacer can work, possibly outside Quebec:', [
        'Supabase: accounts, database and sending password reset emails (sometimes through an email service).',
        'Vercel: website hosting. It receives your IP address when the page loads.'
      ]]],
      ['In your browser', ['Pacer keeps your sign-in, theme choice and running timer. This storage is needed for the app to work. Your browser shows notifications only if you allow them.']],
      ['How long we keep it', ['Until you delete your account (Account, then Delete account). Backup copies at our providers may remain for a while.']],
      ['Your rights', ['You can ask to see, correct, get a copy of or delete your information, and withdraw consent. Write to the address above. You can also complain to the Commission d’accès à l’information du Québec.']],
      ['Security', ['Each account can only reach its own data and the connection to the site is encrypted. No system is perfectly safe. If an incident creates a risk of serious harm, we will tell you.']],
      ['Age', ['You must be at least 14 to use Pacer.']],
      ['Changes', ['We will announce any important change to this policy in the app.']]
    ]],
    terms: ['Terms of use', [
      ['The service', ['Pacer is a free study planner, built as a student project and offered as it is. It may change, break or stop existing.']],
      ['Your exams are still your job', ['Do not rely on Pacer as your only reminder. Check dates with your school. Pacer does not promise any grade.']],
      ['Your account', ['You must be at least 14, use an email that is yours and keep your password secret.']],
      ['Acceptable use', ['Do not try to reach other people’s data, overload or damage the service, or use it for anything illegal. An account that does may be closed.']],
      ['Your content', ['What you enter is yours. Pacer uses it only to give you the service.']],
      ['Liability', ['As far as the law allows, we are not responsible for losses from using Pacer. Nothing here limits the rights Quebec law gives you, including as a consumer.']],
      ['Ending', ['You can delete your account at any time.']],
      ['Law', ['The laws of Quebec and Canada apply.']],
      ['Contact', [`${OWNER}: ${CONTACT_EMAIL}`]]
    ]]
  }
};
