import React from 'react'

function DhlRates({ estimate }: { estimate: any }) {
    return (
        <div><div className="mt-3 pt-3 border-t border-blue-200">
            <div className="text-xs text-gray-600 mb-2">Charge Breakdown:</div>
            <div className="space-y-1">
                {estimate.charges.map((charge: any, idx: number) => (
                    <div key={idx} className="flex justify-between text-xs">
                        <span className="text-gray-600">{charge.type}</span>
                        <span>${charge.amount}</span>
                    </div>
                ))}
            </div>
            {estimate.cutoffTime && (
                <div className="text-xs text-gray-500 mt-2">
                    Cutoff: {new Date(estimate.cutoffTime).toLocaleString()}
                </div>
            )}
        </div></div>
    )
}

export default DhlRates