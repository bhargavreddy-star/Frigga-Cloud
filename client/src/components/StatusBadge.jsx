const STATUS_CLASS_MAP = {
  Applied: 'status-applied',
  Assessment: 'status-assessment',
  Interview: 'status-interview',
  Selected: 'status-selected',
  Rejected: 'status-rejected',
};

const StatusBadge = ({ status }) => {
  const badgeClass = STATUS_CLASS_MAP[status] || 'status-applied';
  return (
    <span className={`status-badge ${badgeClass}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
};

export default StatusBadge;
