
const claims = [
  {
    id: "CLM-2026-001",
    customer: "Alex Morgan",
    type: "Health Insurance",
    amount: "$12,500",
    status: "Under Review",
  },
  {
    id: "CLM-2026-002",
    customer: "Sarah Johnson",
    type: "Life Insurance",
    amount: "$25,000",
    status: "Documents Pending",
  },
  {
    id: "CLM-2026-003",
    customer: "James Wilson",
    type: "Health Insurance",
    amount: "$8,400",
    status: "Processing",
  },
  {
    id: "CLM-2026-004",
    customer: "Emily Davis",
    type: "Property Insurance",
    amount: "$18,200",
    status: "Under Review",
  },
];

const statusStyles: Record<string, string> = {
  "Under Review": "bg-amber-50 text-amber-700",
  "Documents Pending": "bg-rose-50 text-rose-700",
  Processing: "bg-cyan-50 text-cyan-700",
};

export default function RecentClaims() {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5">
        <h2 className="font-semibold text-slate-900">Recent Claims</h2>
        <p className="mt-1 text-sm text-slate-500">
          Latest insurance claim activity
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-4">Claim ID</th>
              <th className="px-5 py-4">Customer</th>
              <th className="px-5 py-4">Insurance</th>
              <th className="px-5 py-4">Amount</th>
              <th className="px-5 py-4">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {claims.map((claim) => (
              <tr key={claim.id} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-800">
                  {claim.id}
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                  {claim.customer}
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                  {claim.type}
                </td>
                <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-800">
                  {claim.amount}
                </td>
                <td className="whitespace-nowrap px-5 py-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[claim.status]}`}>
                    {claim.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
