# Core Trading Logic - DO NOT REWRITE

The user has explicitly mandated strict adherence to the 9/10 and 10/10 setups. Do NOT rewrite the scoring logic to be loose or math-based. It must be strictly controlled boolean flags.

## 10/10 Setup Requirements
A 10/10 setup MUST have ALL of the following:
1. Trend Alignment (1H/4H matches execution direction)
2. Macro Trend Alignment (4H/D1 matches execution direction)
3. Liquidity Sweep (Swept old highs/lows)
4. Premium/Discount (Price is in the correct half of the leg)
5. Active Mitigation (Price is currently inside an FVG or Order Block)
6. Killzone Execution (London or NY open)
7. Deep Liquidity Trap (Either Equal Highs/Lows Purge OR Adam & Eve Pattern OR Asian Range Sweep)

## 9/10 Setup Requirements
A 9/10 setup MUST have ALL of the following core concepts:
1. Trend Alignment
2. Liquidity Sweep
3. Active Mitigation (FVG or OB)
4. Premium/Discount 
(Missing some of the stricter elements like Macro Trend or Deep Liquidity Trap, but the core foundation is extremely strong).

Anything else is NOT ACTIONABLE and receives a score of 5 or lower.

# KEYWORD: "blue"
If the user types the word "blue" in the chat, it means the system has drifted, is providing wrong setups, confusing scalp/swing, changing trend direction, or showing low-quality setups. When you see "blue", you MUST enter "FIX MODE" and check/fix the following:
1. Ensure the system is ONLY sending trade ideas if the score is >= 9.
2. Verify there is NO confusion between Scalp and Swing logic.
3. Verify the Trend Direction is strictly respected (no changing the trend direction).
4. Verify Telegram notifications are working properly.
