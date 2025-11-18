import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(request: Request) {
  try {
    const { content } = await request.json();

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ enhanced: content });
    }

    const anthropic = new Anthropic({
      apiKey: apiKey,
    });

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: `Enhance this social media post to make it more engaging while keeping the core message. Keep it concise and platform-appropriate. Return ONLY the enhanced post text, nothing else:\n\n${content}`
      }]
    });

    const enhanced = message.content[0].type === 'text' ? message.content[0].text : content;

    return NextResponse.json({ enhanced });
  } catch (error) {
    console.error('Enhancement error:', error);
    const { content } = await request.json();
    return NextResponse.json({ enhanced: content });
  }
}
