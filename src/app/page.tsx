'use client';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm flex flex-col gap-4">
        <h1 className="text-4xl font-bold">مساحة عمل نظيفة</h1>
        <p className="text-xl text-muted-foreground text-center">
          تمت عملية إعادة الضبط بنجاح. مساحة العمل جاهزة الآن لاستقبال مشروعك الجديد.
        </p>
      </div>
    </main>
  );
}
