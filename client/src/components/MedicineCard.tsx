import { AnalysisResponse } from "@shared/schema";
import { 
  Pill, 
  Activity, 
  AlertTriangle, 
  Siren, 
  ShieldCheck, 
  Clock,
  CheckCircle2
} from "lucide-react";
import { motion } from "framer-motion";

interface MedicineCardProps {
  data: AnalysisResponse;
}

export function MedicineCard({ data }: MedicineCardProps) {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 text-left">
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="glass-panel rounded-2xl p-6 md:p-8 space-y-6"
      >
        {/* Header Section */}
        <motion.div variants={item} className="flex items-start gap-4 border-b border-white/10 pb-6">
          <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-blue-600 shadow-lg shadow-primary/25">
            <Pill className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-1">
              {data.overview.name}
            </h2>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary-foreground border border-primary/20">
              {data.overview.type}
            </span>
          </div>
        </motion.div>

        {/* Uses Section */}
        <motion.div variants={item} className="space-y-3">
          <div className="flex items-center gap-2 text-accent">
            <CheckCircle2 className="w-5 h-5" />
            <h3 className="text-lg font-semibold">What is it used for?</h3>
          </div>
          <ul className="grid gap-2 pl-2">
            {data.uses.map((use, idx) => (
              <li key={idx} className="flex items-start gap-3 text-gray-300">
                <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2.5 flex-shrink-0" />
                <span>{use}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Mechanism Section */}
        <motion.div variants={item} className="p-4 rounded-xl bg-white/5 border border-white/5">
          <div className="flex items-center gap-2 text-purple-400 mb-2">
            <Activity className="w-5 h-5" />
            <h3 className="font-semibold">How does it work?</h3>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed">
            {data.mechanism}
          </p>
        </motion.div>

        {/* Usage Section */}
        <motion.div variants={item} className="flex items-start gap-3 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <Clock className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-blue-400 mb-1">How is it usually taken?</h3>
            <p className="text-gray-300 text-sm">{data.usage}</p>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-4">
          {/* Side Effects */}
          <motion.div variants={item} className="space-y-3 p-4 rounded-xl bg-orange-500/5 border border-orange-500/10">
            <div className="flex items-center gap-2 text-orange-400">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-semibold">Common Side Effects</h3>
            </div>
            <ul className="space-y-2">
              {data.sideEffects.map((effect, idx) => (
                <li key={idx} className="text-sm text-gray-400 flex items-start gap-2">
                  <span className="text-orange-400/50">•</span>
                  {effect}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Warning Signs */}
          <motion.div variants={item} className="space-y-3 p-4 rounded-xl bg-red-500/5 border border-red-500/10">
            <div className="flex items-center gap-2 text-red-400">
              <Siren className="w-5 h-5" />
              <h3 className="font-semibold">See Doctor Immediately</h3>
            </div>
            <ul className="space-y-2">
              {data.warningSigns.map((sign, idx) => (
                <li key={idx} className="text-sm text-gray-400 flex items-start gap-2">
                  <span className="text-red-400/50">•</span>
                  {sign}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Precautions */}
        <motion.div variants={item} className="space-y-2">
          <div className="flex items-center gap-2 text-yellow-400">
            <ShieldCheck className="w-5 h-5" />
            <h3 className="font-semibold">Important Precautions</h3>
          </div>
          <p className="text-sm text-gray-300 pl-7">
            {data.precautions}
          </p>
        </motion.div>

        {/* Disclaimer */}
        <motion.div variants={item} className="pt-4 border-t border-white/5">
          <p className="text-xs text-center text-gray-500 italic">
            {data.disclaimer}
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
