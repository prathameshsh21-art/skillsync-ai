import React from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { Code2, Database, Layers, Binary, Terminal, Bot, ArrowUpRight } from 'lucide-react';

const PRACTICE_TRACKS = [
  {
    title: 'Data Structures & Algorithms',
    category: 'Core Fundamentals',
    desc: 'Arrays, Two Pointers, Sliding Window, Linked Lists, Binary Trees, Graphs, and Dynamic Programming.',
    topics: ['Arrays & Hashing', 'Two Pointers', 'Trees & BFS/DFS', 'Dynamic Programming'],
    icon: Binary,
    color: '#2563EB',
  },
  {
    title: 'Core Java & OOP Concepts',
    category: 'Language Mastery',
    desc: 'Inheritance, Polymorphism, Collections Framework, Concurrency, Multithreading, and Memory Management.',
    topics: ['OOP Principles', 'Collections Framework', 'Multithreading', 'JVM Internals'],
    icon: Code2,
    color: '#D97706',
  },
  {
    title: 'Spring Boot & Microservices',
    category: 'Backend Architecture',
    desc: 'REST APIs, Dependency Injection, JPA / Hibernate, Spring Security, JWT, and Transaction Management.',
    topics: ['REST Architecture', 'Spring Security', 'JPA & Hibernate', 'Microservices'],
    icon: Layers,
    color: '#16A34A',
  },
  {
    title: 'SQL & Database Optimization',
    category: 'Data Storage',
    desc: 'Complex JOINs, Subqueries, Aggregations, Indexing Strategies, Normalization, and ACID Transactions.',
    topics: ['Advanced SQL Queries', 'Indexing Strategies', 'Database Normalization', 'Transactions'],
    icon: Database,
    color: '#7C3AED',
  },
];

export default function CodingPracticePage() {
  const navigate = useNavigate();

  const handleConsultAI = (trackTitle) => {
    navigate('/chat');
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1100px', margin: '0 auto', width: '100%' }}>
      <PageHeader
        title="Coding Practice Hub"
        description="Curated technical tracks organized by foundational computer science and backend engineering topics."
        badge={<Badge variant="blue" size="sm">Curated Roadmaps</Badge>}
        action={
          <Button
            variant="primary"
            size="md"
            icon={Bot}
            onClick={() => navigate('/chat')}
          >
            Practice with AI
          </Button>
        }
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {PRACTICE_TRACKS.map((track, idx) => {
          const Icon = track.icon;
          return (
            <Card
              key={idx}
              title={track.title}
              subtitle={track.category}
              action={
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '6px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: track.color,
                  }}
                >
                  <Icon size={16} />
                </div>
              }
              footer={
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                    {track.topics.length} core topic modules
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={ArrowUpRight}
                    iconPosition="right"
                    onClick={() => handleConsultAI(track.title)}
                  >
                    Explore in Chat
                  </Button>
                </div>
              }
            >
              <p style={{ fontSize: '0.8125rem', color: '#64748B', lineHeight: 1.5, marginBottom: '1rem' }}>
                {track.desc}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {track.topics.map((topic, tIdx) => (
                  <span
                    key={tIdx}
                    style={{
                      fontSize: '0.75rem',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                      backgroundColor: '#F1F5F9',
                      color: '#334155',
                      border: '1px solid #E2E8F0',
                    }}
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
