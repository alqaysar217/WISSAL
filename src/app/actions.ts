'use server';

export async function submitSurvey(data: { answers: { question: string; answer: string }[]; name: string }) {
  console.log('Survey Submitted:');
  console.log('Player Name:', data.name);
  console.log('Answers:', JSON.stringify(data.answers, null, 2));

  // Here you would typically send data to a Google Sheet using an API.
  // This is a placeholder for that functionality.
  try {
    // const response = await fetch('YOUR_GOOGLE_SHEET_API_ENDPOINT', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({
    //     ...data,
    //     submittedAt: new Date().toISOString(),
    //   }),
    // });
    // if (!response.ok) {
    //   throw new Error('Failed to submit to Google Sheet');
    // }
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000)); 

    return { success: true, message: 'شكراً لمشاركتك! تم تسجيل بياناتك بنجاح.' };
  } catch (error) {
    console.error('Submission Error:', error);
    return { success: false, message: 'حدث خطأ ما أثناء إرسال البيانات. يرجى المحاولة مرة أخرى.' };
  }
}
