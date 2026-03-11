'use client';

import { useMemo, useCallback } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import type { SurveyResponse } from '@/lib/types';
import { surveyQuestions } from '@/lib/survey';
import { 
    Bar, 
    BarChart, 
    CartesianGrid, 
    XAxis, 
    YAxis, 
    Tooltip, 
    ResponsiveContainer, 
    LabelList,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { X as XIcon, FileDown } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

type DashboardProps = {
  onClose: () => void;
};

type AggregatedData = {
  [questionId: number]: {
    questionText: string;
    totalResponses: number;
    options: {
      [optionText: string]: number;
    };
  };
};

type TableData = {
  playerName: string;
  [questionKey: string]: string;
};

const PIE_CHART_COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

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
    
    responses.forEach(response => {
        const answeredQuestions = new Set<string>();
        response.answers.forEach(answer => {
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

  const tableData = useMemo<TableData[] | null>(() => {
    if (!responses) return null;
    return responses.map(res => {
        const row: TableData = { playerName: res.playerName };
        surveyQuestions.forEach(q => {
            const answer = res.answers.find(a => a.question === q.question);
            row[`q${q.id}`] = answer ? answer.answer : '-';
        });
        return row;
    });
  }, [responses]);

  const handleExportCSV = useCallback(() => {
    if (!tableData) return;

    const headers = ['اللاعب', ...surveyQuestions.map(q => q.question)];
    const csvRows = [headers.join(',')];

    tableData.forEach(row => {
        const values = [
            `"${row.playerName}"`,
            ...surveyQuestions.map(q => `"${row[`q${q.id}`] || ''}"`)
        ];
        csvRows.push(values.join(','));
    });

    const csvString = csvRows.join('\n');
    const blob = new Blob([`\uFEFF${csvString}`], { type: 'text/csv;charset=utf-8;' }); // \uFEFF for BOM to support Arabic in Excel

    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'survey_responses.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  }, [tableData]);

  const renderChart = (questionId: number) => {
    if (!aggregatedData) return null;

    const questionData = aggregatedData[questionId];
    const surveyQ = surveyQuestions.find(q => q.id === questionId);
    if (!questionData || !surveyQ || questionData.totalResponses === 0) {
      return <p className="text-muted-foreground text-center p-4">لا توجد بيانات لهذا السؤال بعد.</p>;
    }
    
    const chartData = Object.entries(questionData.options).map(([name, value]) => ({
      name,
      value,
    }));
    
    // Pie Chart for Gender (Question 2)
    if (questionId === 2) {
      return (
        <ResponsiveContainer width="100%" height={300}>
            <PieChart>
                <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                >
                    {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_CHART_COLORS[index % PIE_CHART_COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}/>
                <Legend />
            </PieChart>
        </ResponsiveContainer>
      );
    }
    
    // Vertical Bar Chart for Age (Question 1)
    if (questionId === 1) {
        return (
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fill: 'hsl(var(--foreground))' }} />
                    <YAxis tick={{ fill: 'hsl(var(--foreground))' }} />
                    <Tooltip cursor={{ fill: 'hsl(var(--primary) / 0.1)' }} contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}/>
                    <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]}>
                        <LabelList dataKey="value" position="top" style={{ fill: 'hsl(var(--foreground))' }} />
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        );
    }

    // Default: Horizontal Bar Chart
    const barChartData = chartData.map(d => ({ ...d, percentage: ((d.value / questionData.totalResponses) * 100).toFixed(1) + '%' }));

    return (
      <ResponsiveContainer width="100%" height={150 + barChartData.length * 20}>
        <BarChart data={barChartData} layout="vertical" margin={{ left: 10, right: 50, top: 5, bottom: 5 }} barSize={25}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis type="number" hide />
          <YAxis 
            type="category" 
            dataKey="name" 
            width={150} 
            tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }} 
            interval={0}
           />
          <Tooltip 
            cursor={{ fill: 'hsl(var(--primary) / 0.1)' }}
            contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}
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
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <header className="flex items-center justify-between mb-8 sticky top-0 bg-background/95 py-4 z-10 border-b">
              <div className="flex items-center gap-4">
                <h1 className="text-3xl font-bold text-primary font-headline">لوحة التحكم</h1>
                <Button variant="outline" size="sm" onClick={handleExportCSV} disabled={!tableData || isLoading}>
                    <FileDown className="ml-2 h-4 w-4" />
                    تصدير CSV
                </Button>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <XIcon className="h-6 w-6" />
                <span className="sr-only">إغلاق</span>
              </Button>
            </header>

            {isLoading && (
              <div className="grid gap-6 md:grid-cols-2">
                {[...Array(4)].map((_, i) => (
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
              <>
                <div className="grid gap-8 md:grid-cols-2 mb-12">
                    {surveyQuestions.map(q => (
                    <Card key={q.id} className="overflow-hidden shadow-md">
                        <CardHeader>
                        <CardTitle>{q.id}. {q.question}</CardTitle>
                        </CardHeader>
                        <CardContent>
                        {renderChart(q.id)}
                        </CardContent>
                    </Card>
                    ))}
                </div>

                <Card className="shadow-md">
                    <CardHeader>
                        <CardTitle>الاستجابات التفصيلية</CardTitle>
                        <CardDescription>عرض جميع الإجابات الفردية من اللاعبين.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="w-full overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="min-w-[150px]">اسم اللاعب</TableHead>
                                        {surveyQuestions.map(q => (
                                            <TableHead key={q.id} className="min-w-[200px]">{`س${q.id}: ${q.question}`}</TableHead>
                                        ))}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {tableData && tableData.length > 0 ? (
                                        tableData.map((row, index) => (
                                            <TableRow key={index}>
                                                <TableCell className="font-medium">{row.playerName}</TableCell>
                                                {surveyQuestions.map(q => (
                                                    <TableCell key={q.id}>{row[`q${q.id}`]}</TableCell>
                                                ))}
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={surveyQuestions.length + 1} className="text-center">
                                                لا توجد استجابات لعرضها.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
              </>
            )}
        </div>
      </ScrollArea>
    </div>
  );
}
