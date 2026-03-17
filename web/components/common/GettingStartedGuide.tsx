"use client";

interface Step {
  title: string;
  description: string;
}

interface GettingStartedGuideProps {
  steps: Step[];
}

export function GettingStartedGuide({ steps }: GettingStartedGuideProps) {
  return (
    <div className="bg-gradient-to-br from-olive-50 to-cream-50 border border-olive-100 rounded-xl p-8">
      <h2 className="text-lg font-semibold text-olive-800 mb-4">
        Getting Started Guide
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {steps.map((step, index) => (
          <div key={step.title}>
            <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm mb-2">
              {index + 1}
            </div>
            <h3 className="text-sm font-semibold text-olive-800 mb-1">
              {step.title}
            </h3>
            <p className="text-olive-500 text-xs">{step.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
