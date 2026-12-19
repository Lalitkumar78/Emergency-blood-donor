export default function DonorCard({ donor, distanceKm, aiPriorityScore }) {
  return (
    <div className="donor-card">
      <span className="bg-tag">{donor.bloodGroup}</span>
      <div className="meta">
        {donor.user?.name || "Verified Donor"} · {distanceKm ?? "?"} km away
      </div>
      <div className="meta">{donor.user?.phone}</div>
      {typeof aiPriorityScore === "number" && (
        <div className="score-bar">
          <span style={{ width: `${aiPriorityScore}%` }} />
        </div>
      )}
    </div>
  );
}
