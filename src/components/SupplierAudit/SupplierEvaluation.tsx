'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useFormContext } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

// Evaluation parameters
const evaluationParameters = [
    { id: 'quality', name: 'Product Quality', weight: 20 },
    { id: 'delivery', name: 'Delivery Performance', weight: 20 },
    { id: 'price', name: 'Price Competitiveness', weight: 15 },
    { id: 'communication', name: 'Communication & Responsiveness', weight: 15 },
    { id: 'innovation', name: 'Innovation & Flexibility', weight: 10 },
    { id: 'service', name: 'Service Level', weight: 10 },
    { id: 'compliance', name: 'Regulatory Compliance', weight: 10 },
];

export function SupplierEvaluation() {
    const { register, formState: { errors }, setValue, watch, trigger } = useFormContext();
    const [totalScore, setTotalScore] = useState(0);
    const [percentageScore, setPercentageScore] = useState(0);
    const [creditTerm, setCreditTerm] = useState(30);
    const [isScoreUpdating, setIsScoreUpdating] = useState(false);

    // Watch all evaluation parameters for real-time updates
    const evaluationValues = evaluationParameters.map(param =>
        watch(`evaluation.${param.id}.rating`)
    );

    // Calculate total score and percentage whenever ratings change
    useEffect(() => {
        const weightSum = evaluationParameters.reduce((sum, param) => sum + param.weight, 0);

        let score = 0;
        let filledCount = 0;

        evaluationParameters.forEach(param => {
            const rating = parseInt(watch(`evaluation.${param.id}.rating`) || '0');
            if (rating > 0) {
                score += (rating / 5) * param.weight;
                filledCount++;
            }
        });

        // Visual feedback that score is updating
        setIsScoreUpdating(true);
        setTotalScore(score);
        setPercentageScore(filledCount === evaluationParameters.length ? (score / weightSum) * 100 : 0);

        // Reset the updating animation after a short delay
        const timer = setTimeout(() => {
            setIsScoreUpdating(false);
        }, 600);

        return () => clearTimeout(timer);
    }, [watch, evaluationValues]); // Depend on the specific fields that affect the score

    const handleRatingChange = (paramId: string, rating: number) => {
        // Immediately set the visual feedback
        setIsScoreUpdating(true);

        // Update the form value
        setValue(`evaluation.${paramId}.rating`, rating.toString(), { shouldValidate: true });

        // Trigger form validation
        trigger('evaluation');
    };

    const incrementCreditTerm = () => {
        const newTerm = Math.min(creditTerm + 30, 180);
        setCreditTerm(newTerm);
        setValue('creditTerm', newTerm);
    };

    const decrementCreditTerm = () => {
        const newTerm = Math.max(creditTerm - 30, 0);
        setCreditTerm(newTerm);
        setValue('creditTerm', newTerm);
    };

    return (
        <Card className="mb-4 shadow-md border border-gray-100 rounded-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 pb-2 pt-3 px-4">
                <CardTitle className="text-sm font-medium flex items-center gap-2 text-indigo-800">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-80"><path d="m8 3 4 8 5-5 5 15H2L8 3z" /></svg>
                    Supplier Evaluation
                </CardTitle>
                <CardDescription className="text-xs text-indigo-600/70">
                    Rate supplier performance (1-5 scale)
                </CardDescription>
            </CardHeader>

            {/* Score Summary - Show at top for quick reference */}
            <div className="px-4 py-3 flex flex-row justify-between items-center bg-gradient-to-r from-indigo-50/80 to-purple-50/80 border-y border-indigo-100">
                <div>
                    <h4 className="text-xs font-medium text-indigo-700">Overall Score</h4>
                    <div className={cn(
                        "text-base font-bold text-indigo-900 transition-all",
                        isScoreUpdating && "scale-110 text-indigo-600"
                    )}>
                        {percentageScore > 0 ? `${percentageScore.toFixed(1)}%` : 'Pending'}
                    </div>
                </div>
                <div className="w-36 sm:w-48 md:w-60">
                    <div className="h-6 w-full bg-gray-100 rounded-full overflow-hidden shadow-inner">
                        <div
                            className={cn(
                                "h-full transition-all duration-500",
                                isScoreUpdating ? "animate-pulse" : "",
                                percentageScore >= 80 ? "bg-gradient-to-r from-green-400 to-green-500" :
                                    percentageScore >= 60 ? "bg-gradient-to-r from-indigo-400 to-indigo-500" :
                                        percentageScore >= 40 ? "bg-gradient-to-r from-amber-400 to-amber-500" :
                                            "bg-gradient-to-r from-red-400 to-red-500"
                            )}
                            style={{ width: `${percentageScore}%` }}
                        />
                    </div>
                    <div className={cn(
                        "text-xs text-indigo-700 flex justify-end mt-1 font-medium transition-all",
                        isScoreUpdating && "text-indigo-500 font-bold"
                    )}>
                        {percentageScore > 0
                            ? percentageScore >= 80 ? 'Excellent'
                                : percentageScore >= 60 ? 'Good'
                                    : percentageScore >= 40 ? 'Average'
                                        : 'Poor'
                            : 'Rate all parameters'}
                    </div>
                </div>
            </div>

            <CardContent className="space-y-3 px-4 py-3">
                {evaluationParameters.map(param => (
                    <div key={param.id} className="border border-gray-100 rounded-md p-2 sm:p-3 space-y-2 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex flex-wrap items-center justify-between">
                            <Label className="text-xs font-medium text-gray-700">
                                {param.name} <span className="text-xs text-indigo-500 opacity-80 ml-1">({param.weight}%)</span>
                            </Label>
                            <div className={cn(
                                "text-xs font-medium px-2 py-1 rounded-md",
                                watch(`evaluation.${param.id}.rating`)
                                    ? parseInt(watch(`evaluation.${param.id}.rating`)) >= 4
                                        ? "bg-green-50 text-green-700 border border-green-100"
                                        : parseInt(watch(`evaluation.${param.id}.rating`)) >= 3
                                            ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                                            : parseInt(watch(`evaluation.${param.id}.rating`)) >= 2
                                                ? "bg-amber-50 text-amber-700 border border-amber-100"
                                                : "bg-red-50 text-red-700 border border-red-100"
                                    : "bg-gray-50 text-gray-500 border border-gray-100"
                            )}>
                                {watch(`evaluation.${param.id}.rating`) ? `${watch(`evaluation.${param.id}.rating`)}/5` : 'Not rated'}
                            </div>
                        </div>

                        <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map(rating => (
                                <Button
                                    key={rating}
                                    type="button"
                                    variant="outline"
                                    className={cn(
                                        "flex-1 h-8 px-0 text-xs transition-all duration-200",
                                        parseInt(watch(`evaluation.${param.id}.rating`) || '0') === rating
                                            ? rating >= 4
                                                ? "border-green-400 bg-green-50 text-green-700 transform scale-105"
                                                : rating >= 3
                                                    ? "border-indigo-400 bg-indigo-50 text-indigo-700 transform scale-105"
                                                    : rating >= 2
                                                        ? "border-amber-400 bg-amber-50 text-amber-700 transform scale-105"
                                                        : "border-red-400 bg-red-50 text-red-700 transform scale-105"
                                            : "border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:scale-105"
                                    )}
                                    onClick={() => handleRatingChange(param.id, rating)}
                                >
                                    {rating}
                                </Button>
                            ))}
                        </div>

                        {(errors.evaluation as Record<string, any>)?.[param.id]?.rating && (
                            <p className="text-xs text-red-600 flex items-center gap-1">
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                                Rating required
                            </p>
                        )}
                    </div>
                ))}

                <div className="border border-gray-100 rounded-md p-3 space-y-3 mt-2 shadow-sm">
                    <div>
                        <h3 className="text-xs font-medium py-1.5 px-3 mb-3 bg-gray-50 rounded-md text-indigo-700 border-l-2 border-indigo-400">Additional Information</h3>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <Label className="text-xs font-medium text-gray-700">Credit Terms (Days)</Label>
                        <div className="flex items-center">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 border-gray-200 text-gray-600"
                                onClick={decrementCreditTerm}
                                disabled={creditTerm <= 0}
                            >
                                -
                            </Button>
                            <Input
                                type="number"
                                className="w-20 h-8 text-center mx-2 text-xs border-gray-200 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                value={creditTerm}
                                {...register('creditTerm', {
                                    onChange: (e) => {
                                        const val = parseInt(e.target.value) || 0;
                                        setCreditTerm(val);
                                        setValue('creditTerm', val);
                                    }
                                })}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 border-gray-200 text-gray-600"
                                onClick={incrementCreditTerm}
                                disabled={creditTerm >= 180}
                            >
                                +
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-1.5 mt-2">
                        <Label className="text-xs font-medium text-gray-700">Overall Notes</Label>
                        <Textarea
                            placeholder="Add final notes about supplier performance..."
                            className="min-h-20 text-xs border-gray-200 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                            {...register('evaluationNotes')}
                        />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
