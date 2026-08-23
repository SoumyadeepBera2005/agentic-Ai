import { GitBranch, PlayCircle, CheckCircle2, Bot, ArrowUpRight } from 'lucide-react';

export default function MetricGrid({ stats }) {
  const cards = [
    {
      title: 'Total Workflows',
      value: stats?.totalWorkflows ?? 0,
      subtext: `${stats?.activeWorkflows ?? 0} active`,
      icon: GitBranch,
      color: 'from-blue-600 to-indigo-600',
      iconColor: 'text-blue-400'
    },
    {
      title: 'Total Executions',
      value: stats?.totalExecutions ?? 0,
      subtext: `${stats?.completedExecutions ?? 0} succeeded`,
      icon: PlayCircle,
      color: 'from-purple-600 to-indigo-600',
      iconColor: 'text-purple-400'
    },
    {
      title: 'Success Rate',
      value: `${stats?.successRate ?? 100}%`,
      subtext: 'Across all agent runs',
      icon: CheckCircle2,
      color: 'from-emerald-600 to-teal-600',
      iconColor: 'text-emerald-400'
    },
    {
      title: 'Active Agents',
      value: '5/5',
      subtext: 'Planner, Exec, Val, Rec, Mon',
      icon: Bot,
      color: 'from-amber-600 to-orange-600',
      iconColor: 'text-amber-400'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div key={idx} className="glass-panel rounded-xl p-5 border border-dark-border relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{card.title}</span>
              <div className={`p-2 rounded-lg bg-dark-hover ${card.iconColor}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <h2 className="text-2xl font-extrabold text-white tracking-tight">{card.value}</h2>
              <span className="text-[11px] text-gray-400 font-medium flex items-center">
                {card.subtext}
              </span>
            </div>

            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r opacity-50 group-hover:opacity-100 transition" />
          </div>
        );
      })}
    </div>
  );
}
