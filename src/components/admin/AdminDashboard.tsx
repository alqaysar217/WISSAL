'use client';

import { useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import type { SurveyResponse } from '@/lib/types';
import { surveyQuestions } from '@/lib/survey';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, LabelList } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { X as XIcon } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

type DashboardProps = {
  onClose: () => void;
};

// Define a structure for the aggregated data
type AggregatedData = {
  [questionId: number]: {
    questionText: string;
    totalResponses: number;
    options: {
      [optionText: string]: number;
    };
  };
};

export default function AdminDashboard({ onClose }: DashboardProps) {
  const firestore = useFirestore();

  const responsesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'surveyResponses'));
  }, [firestore]);

  const { data: responses, isLoading } = useCollection<SurveyResponse>(responsesQuery);

  const aggregatedData = useMemo<AggregatedData | null>(() => {
    if (!responses) return null;

    const data: AggregatedData = {};

    // Initialize data structure from surveyQuestions
    surveyQuestions.forEach(q => {
      data[q.id] = {
        questionText: q.question,
        totalResponses: 0,
        options: {},
      };
      q.options.forEach(o => {
        data[q.id].options[o.text] = 0;
      });
    });
    
    // Aggregate responses
    responses.forEach(response => {
        const answeredQuestions = new Set<string>();
        response.answers.forEach(answer => {
            // Ensure we only count one answer per question per user survey
            if (answeredQuestions.has(answer.question)) return;

            const questionId = surveyQuestions.find(q => q.question === answer.question)?.id;
            if (questionId && data[questionId]) {
            data[questionId].totalResponses += 1;
            if (data[questionId].options.hasOwnProperty(answer.answer)) {
                data[questionId].options[answer.answer] += 1;
            }
            answeredQuestions.add(answer.question);
            }
      });
    });

    return data;
  }, [responses]);

  const renderChart = (questionId: number) => {
    if (!aggregatedData) return null;

    const questionData = aggregatedData[questionId];
    if (!questionData || questionData.totalResponses === 0) {
      return <p className="text-muted-foreground text-center p-4">لا توجد بيانات لهذا السؤال بعد.</p>;
    }
    
    const chartData = Object.entries(questionData.options).map(([name, value]) => ({
      name,
      value,
      percentage: ((value / questionData.totalResponses) * 100).toFixed(1) + '%',
    }));

    return (
      <ResponsiveContainer width="100%" height={250 + chartData.length * 10}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 50, top: 5, bottom: 5 }} barSize={30}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis type="number" hide />
          <YAxis 
            type="category" 
            dataKey="name" 
            width={120} 
            tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }} 
            interval={0}
           />
          <Tooltip 
            cursor={{ fill: 'hsl(var(--primary) / 0.1)' }}
            contentStyle={{ 
                backgroundColor: 'hsl(var(--background))',
                borderColor: 'hsl(var(--border))',
                borderRadius: 'var(--radius)',
            }}
            labelStyle={{ color: 'hsl(var(--primary))', fontWeight: 'bold' }}
          />
          <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]}>
             <LabelList dataKey="percentage" position="right" offset={10} style={{ fill: 'hsl(var(--foreground))', fontSize: 12, fontWeight: 'bold' }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm animate-in fade-in">
      <ScrollArea className="h-full w-full">
        <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
            <header className="flex items-center justify-between mb-8 sticky top-0 bg-background/95 py-4 z-10">
              <h1 className="text-3xl font-bold text-primary font-headline">لوحة التحكم</h1>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <XIcon className="h-6 w-6" />
                <span className="sr-only">إغلاق</span>
              </Button>
            </header>

            {isLoading && (
              <div className="grid gap-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i}>
                    <CardHeader>
                       <Skeleton className="h-8 w-3/4" />
                    </CardHeader>
                    <CardContent>
                       <Skeleton className="h-[250px] w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
            
            {!isLoading && aggregatedData && (
              <div className="grid gap-8">
                {surveyQuestions.map(q => (
                  <Card key={q.id} className="overflow-hidden">
                    <CardHeader>
                      <CardTitle>{q.id}. {q.question}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {renderChart(q.id)}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
        </div>
      </ScrollArea>
    </div>
  );
}
