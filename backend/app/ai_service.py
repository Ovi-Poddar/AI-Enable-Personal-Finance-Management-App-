import os
from pathlib import Path
from dotenv import load_dotenv
from typing import List
from app.schemas import TransactionResponse, BudgetResponse, FinancialSummary

# Load .env from backend directory so it's found regardless of CWD
_env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(_env_path)


def _strip_key(key: str) -> str:
    if not key:
        return ""
    key = key.strip()
    if (key.startswith('"') and key.endswith('"')) or (key.startswith("'") and key.endswith("'")):
        key = key[1:-1].strip()
    return key


class AIService:
    """Uses OpenAI for AI-powered financial summary and suggestions."""

    def __init__(self):
        openai_key = _strip_key(os.getenv("OPENAI_API_KEY") or "")
        if not openai_key:
            raise ValueError(
                "OPENAI_API_KEY not found. Set it in backend/.env (get a key at https://platform.openai.com/api-keys)"
            )
        from openai import OpenAI
        self._client = OpenAI(api_key=openai_key)
        self._model = (os.getenv("OPENAI_MODEL") or "gpt-4o-mini").strip()

    def _generate(self, prompt: str, max_tokens: int = 500) -> str:
        response = self._client.chat.completions.create(
            model=self._model,
            messages=[
                {"role": "system", "content": "You are a helpful personal finance advisor. Provide clear, actionable insights."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=max_tokens,
            temperature=0.7,
        )
        return (response.choices[0].message.content or "").strip()

    def generate_summary(self, transactions: List[TransactionResponse],
                       budgets: List[BudgetResponse],
                       summary: FinancialSummary) -> str:
        """Generate an AI-powered financial summary"""
        transaction_text = "\n".join([
            f"- {t.date.strftime('%Y-%m-%d')}: {t.transaction_type.value} of ${t.amount:.2f} in {t.category} - {t.description}"
            for t in transactions[-20:]
        ])
        budget_text = "\n".join([f"- {b.category}: ${b.amount:.2f} ({b.period})" for b in budgets])

        prompt = f"""Analyze the following financial data and provide a concise, helpful summary.

Financial Summary:
- Total Income: ${summary.total_income:.2f}
- Total Expenses: ${summary.total_expenses:.2f}
- Net Balance: ${summary.net_balance:.2f}
- Number of Transactions: {summary.transactions_count}
- Period: {summary.period}

Recent Transactions:
{transaction_text}

Budgets:
{budget_text}

Please provide:
1. A brief overview of the financial situation
2. Key insights about spending patterns
3. Notable observations (e.g., overspending in categories, good savings, etc.)
4. One actionable recommendation

Keep the response concise and practical (2-3 paragraphs)."""

        try:
            return self._generate(prompt, max_tokens=500)
        except Exception as e:
            return f"Error generating summary: {str(e)}"

    def generate_suggestions(self, transactions: List[TransactionResponse],
                           budgets: List[BudgetResponse],
                           summary: FinancialSummary) -> str:
        """Generate AI-powered financial suggestions"""
        category_spending = {}
        for t in transactions:
            if t.transaction_type.value == "expense":
                category_spending[t.category] = category_spending.get(t.category, 0) + t.amount
        category_text = "\n".join([
            f"- {cat}: ${amount:.2f}"
            for cat, amount in sorted(category_spending.items(), key=lambda x: x[1], reverse=True)[:10]
        ])
        budget_text = "\n".join([f"- {b.category}: Budget ${b.amount:.2f} ({b.period})" for b in budgets])

        prompt = f"""Based on the following financial data, provide specific, actionable suggestions.

Financial Overview:
- Total Income: ${summary.total_income:.2f}
- Total Expenses: ${summary.total_expenses:.2f}
- Net Balance: ${summary.net_balance:.2f}

Top Spending Categories:
{category_text}

Budgets:
{budget_text}

Provide 3-5 specific, actionable suggestions to improve financial health. Consider:
- Budget management
- Spending optimization
- Savings opportunities
- Category-specific recommendations

Format as a numbered list with clear, actionable items."""

        try:
            return self._generate(prompt, max_tokens=600)
        except Exception as e:
            return f"Error generating suggestions: {str(e)}"
