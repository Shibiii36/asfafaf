import React from 'react';
import { Filter, Cpu, Eye, Search, Mail, CheckSquare, Send, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function PipelineView({ metrics, setActiveTab }) {
  const stageCounts = metrics?.stageCounts || {};

  const stages = [
    {
      id: 1,
      name: 'Stage 1: Fast Filter',
      icon: <Filter size={24} color="#64748b" />,
      color: '#64748b',
      count: stageCounts[1] || 0,
      desc: 'Instant keyword & industry heuristics. Eliminates non-technical B2C businesses (restaurants, salons, retail) without AI cost or delay.',
      actionLabel: 'View Excluded',
      filterVal: '1'
    },
    {
      id: 2,
      name: 'Stage 2: AI Qualification',
      icon: <Cpu size={24} color="var(--accent-cyan)" />,
      color: 'var(--accent-cyan)',
      count: stageCounts[2] || 0,
      desc: 'Evaluates company description against EmbedX Solutions capabilities. Assigns 0–100 relevance score and priority (High: 75+, Med: 50–74, Low: <50).',
      actionLabel: 'View Pending AI',
      filterVal: '2'
    },
    {
      id: 3,
      name: 'Stage 3: Manual Review Queue',
      icon: <Eye size={24} color="#fbbf24" />,
      color: '#fbbf24',
      count: stageCounts[3] || 0,
      desc: 'Medium priority leads or companies requiring manual verification of technical needs or custom contact lookups.',
      actionLabel: 'Review Leads',
      filterVal: '3'
    },
    {
      id: 4,
      name: 'Stage 4: Contact Discovery',
      icon: <Search size={24} color="#a855f7" />,
      color: '#a855f7',
      count: stageCounts[4] || 0,
      desc: 'Finds verified public business emails (official website contact pages, IndiaFilings patterns). Never guesses info@ unless verified.',
      actionLabel: 'View Searching',
      filterVal: '4'
    },
    {
      id: 5,
      name: 'Stage 5: Personalized Email Gen',
      icon: <Mail size={24} color="#ec4899" />,
      color: '#ec4899',
      count: stageCounts[5] || 0,
      desc: 'Generates specific, non-spammy email subject and body tailored strictly to company business and matched EmbedX engineering capability.',
      actionLabel: 'View Drafts',
      filterVal: '5'
    },
    {
      id: 6,
      name: 'Stage 6: Approved & Sending Queue',
      icon: <CheckSquare size={24} color="#3b82f6" />,
      color: '#3b82f6',
      count: stageCounts[6] || 0,
      desc: 'Emails reviewed and approved by sales engineer. Worker sends via Gmail observing daily rate limits (50/day) and delay timers (30s).',
      actionLabel: 'View Queued',
      filterVal: '6'
    },
    {
      id: 7,
      name: 'Stage 7: Sent & Reply Tracking',
      icon: <Send size={24} color="#10b981" />,
      color: '#10b981',
      count: stageCounts[7] || 0,
      desc: 'Dispatched emails being tracked for replies. Classifies replies into Interested (Hot Lead), Requested Info, Not Now, or DNC suppression.',
      actionLabel: 'View Dispatched',
      filterVal: '7'
    }
  ];

  return (
    <div className="animate-fade-in" style={{ padding: '32px 0', maxWidth: '1400px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>The 7-Stage Autonomous Processing Pipeline</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '800px' }}>
          Our system is built for large-scale processing of hundreds of thousands of companies. Each record flows through these 7 logical stages asynchronously to ensure lead quality and protect sender reputation.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '32px' }}>
          {stages.map((st, idx) => (
            <div
              key={st.id}
              className="glass-panel"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '20px',
                borderLeft: `5px solid ${st.color}`,
                background: 'rgba(8, 11, 17, 0.6)',
                padding: '20px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: '1 1 400px' }}>
                <div style={{
                  padding: '16px', borderRadius: '16px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {st.icon}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <h3 style={{ fontSize: '1.25rem', color: st.color }}>{st.name}</h3>
                    <span style={{
                      padding: '2px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 800,
                      background: 'rgba(255,255,255,0.08)', color: 'var(--text-primary)'
                    }}>
                      {st.count} Companies
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
                    {st.desc}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <button
                  onClick={() => setActiveTab('pipeline')}
                  className="btn btn-sm btn-secondary"
                >
                  {st.actionLabel} <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
