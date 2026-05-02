import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const navigate = useNavigate();

  const roles = [
    {
      path: '/donor',
      icon: '💝',
      tag: 'DONOR',
      title: 'Donor',
      desc: 'Log your donations on the blockchain',
      accent: 'var(--purple)'
    },
    {
      path: '/ngo',
      icon: '🏢',
      tag: 'NGO',
      title: 'NGO',
      desc: 'Receive and forward donations to orphanages',
      accent: 'var(--green)'
    },
    {
      path: '/orphanage',
      icon: '🏠',
      tag: 'ORPHANAGE',
      title: 'Orphanage',
      desc: 'Receive donations and track inventory',
      accent: 'var(--amber)'
    },
    {
      path: '/transmitter',
      icon: '🚚',
      tag: 'TRANSMITTER',
      title: 'Transmitter',
      desc: 'Transport donations between locations',
      accent: 'var(--coral)'
    },
    {
      path: '/auditor',
      icon: '🔍',
      tag: 'AUDITOR',
      title: 'Auditor',
      desc: 'View complete supply chain audit trail',
      accent: 'var(--lilac)'
    }
  ];

  return (
    <div className="landing">
      <div className="landing-hero">
        <div className="landing-badge">BLOCKCHAIN POWERED</div>
        <h1 className="landing-title">Supply Chain</h1>
        <p className="landing-sub">
          Transparent donation tracking from donors to orphanages.
          Every transaction recorded on the blockchain.
        </p>
      </div>

      <div className="role-grid">
        {roles.map((role) => (
          <div
            key={role.path}
            className="role-card"
            style={{ '--accent': role.accent }}
            onClick={() => navigate(role.path)}
          >
            <div className="role-tag-small">{role.tag}</div>
            <div className="role-icon">{role.icon}</div>
            <div className="role-card-title">{role.title}</div>
            <div className="role-card-desc">{role.desc}</div>
            <div className="role-card-arrow">→</div>
          </div>
        ))}
      </div>

      <div className="landing-footer">
        <span>Built with React + Vite</span>
        <span>•</span>
        <span>Ethereum Blockchain</span>
        <span>•</span>
        <span>MetaMask Integration</span>
      </div>
    </div>
  );
}

// Made with Bob
