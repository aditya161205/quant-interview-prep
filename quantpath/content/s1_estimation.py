import numpy as np
from scipy import stats

from data import fat_returns, normal_returns

TITLE = "Estimation: MLE, standard errors and the delta method"
SUMMARY = "Method of moments, the large-sample theory of maximum likelihood (Fisher information, efficiency), the delta method and the parametric bootstrap: how precise is a Sharpe ratio or a VaR?"
KIND = "core"

LESSON = r"""
Every number a quant reports (a Sharpe ratio, a beta, a volatility, a VaR) is an **estimate**, and whether you act on it depends on its **standard error**. This step is the theory behind those error bars (Wasserman, *All of Statistics*, chapters 6 and 9).

## Models

A **parametric** model has finitely many parameters: normal returns $(\mu, \sigma)$, a Student-t $(\mu, s, \nu)$, GARCH. A **nonparametric** model assumes almost nothing about the distribution (next step). Parametric estimates are more precise when the model is right and confidently wrong when it isn't: a normal model's 99% VaR can look precise while ignoring the fat tails that matter.

Recap from Statistics: judge an estimator by bias, standard error and $\text{MSE} = \text{bias}^2 + \text{se}^2$; it's **consistent** if it converges to the truth as $n \to \infty$.

## Method of moments

Set the model's moments equal to the sample's and solve. A Student-t with $\nu > 4$ degrees of freedom has excess kurtosis $\kappa = 6/(\nu - 4)$, so

$$\hat\nu = 4 + 6/\hat\kappa$$

Moment estimators are fast and consistent but usually not efficient, and higher sample moments are noisy (a few extreme days dominate the kurtosis). Their main job in practice is providing **starting values** for maximum likelihood.

## Maximum likelihood, properly

The MLE maximises $\ell(\theta) = \sum_i \log f(x_i; \theta)$. Under mild conditions it is:

- **consistent**;
- **equivariant**: the MLE of $g(\theta)$ is $g(\hat\theta)$. The MLE of volatility is the square root of the MLE of variance, and the MLE of a normal VaR is $-(\hat\mu + z_\alpha\hat\sigma)$;
- **asymptotically normal**: $\hat\theta \approx N\big(\theta, \tfrac{1}{n I(\theta)}\big)$, so $\text{se} = 1/\sqrt{n I(\hat\theta)}$;
- **efficient**: no unbiased estimator has variance below the **Cramér–Rao bound** $1/(nI(\theta))$, and the MLE attains it as $n$ grows.

The **Fisher information** $I(\theta) = -E\big[\partial^2 \log f(X;\theta)/\partial\theta^2\big]$ measures how sharply curved the log-likelihood is: a sharp peak pins the parameter down. Results to know cold:

| Model | MLE | se |
|---|---|---|
| Bernoulli (hit rate) | $\hat p = \bar x$ | $\sqrt{\hat p(1-\hat p)/n}$ |
| Poisson (events per period) | $\hat\lambda = \bar x$ | $\sqrt{\hat\lambda/n}$ |
| Exponential (waiting times) | $\hat\lambda = 1/\bar x$ | $\hat\lambda/\sqrt n$ |
| Normal mean | $\bar x$ | $\hat\sigma/\sqrt n$ |
| Normal sd | $\hat\sigma$ (divide by $n$) | $\hat\sigma/\sqrt{2n}$ |

With several parameters, $I(\theta)$ is a matrix and $\text{Cov}(\hat\theta) \approx I_n(\hat\theta)^{-1}$. In practice you use the **observed information**, the Hessian of $-\ell$ at the optimum, which numerical optimisers hand you almost for free: invert it and take square roots of the diagonal.

## The delta method

You rarely care about $\theta$ itself, but about a function of it: a volatility from a variance, a VaR, a Sharpe ratio. If $\hat\theta \approx N(\theta, \text{se}^2)$ and $g$ is smooth,

$$\text{se}\big(g(\hat\theta)\big) \approx |g'(\hat\theta)|\,\text{se}(\hat\theta), \qquad\text{and with several parameters}\qquad \text{Var}\,g(\hat\theta) \approx \nabla g^\top\,\Sigma\,\nabla g$$

**The Sharpe ratio's standard error.** Take $g(\mu, \sigma) = \mu/\sigma$ for normal returns, where $\text{Var}\,\hat\mu = \sigma^2/n$, $\text{Var}\,\hat\sigma = \sigma^2/2n$ and the two are independent. Then $\nabla g = (1/\sigma, -\mu/\sigma^2)$ and

$$\text{Var}(\widehat{SR}) \approx \frac{1}{n}\Big(1 + \frac{SR^2}{2}\Big)$$

for the Sharpe ratio per period over $n$ periods. Annualising multiplies both the Sharpe ratio and its se by $\sqrt{252}$, so with daily data the annual Sharpe ratio's se is about $1/\sqrt{\text{years}}$. Real returns aren't normal: with skewness $\gamma_3$ and kurtosis $\gamma_4$ the same calculation (Mertens, 2002) gives

$$\text{Var}(\widehat{SR}) \approx \frac{1}{n}\Big(1 - \gamma_3\,SR + \frac{\gamma_4 - 1}{4}\,SR^2\Big)$$

Negative skew (short volatility, carry, selling insurance) **inflates** the uncertainty: a smooth track record with rare crashes says less than its Sharpe ratio suggests.

## The parametric bootstrap

When the delta-method algebra gets ugly (a GARCH-implied VaR, a calibrated model's price), simulate instead. Fit the model, draw many fake datasets of the same size from the fitted model, refit each one, and take the standard deviation of the quantity you care about. All it needs is code you already have: the fitting function.

## Sufficiency and exponential families

A **sufficient statistic** contains everything the data say about $\theta$: for normal data $(\sum x_i, \sum x_i^2)$, for a hit rate the number of wins. That's why streaming estimators only need running sums. Normal, Bernoulli, Poisson, exponential and gamma are **exponential families**: the log-likelihood is concave in the natural parameters, so the MLE is unique and matches the sufficient statistics' expected values to their sample values.

## Computing MLEs

Closed forms exist for the textbook models. Otherwise, minimise $-\ell$ numerically (Newton or BFGS, e.g. `scipy.optimize.minimize`), starting from method-of-moments values. For models with hidden states, such as a mixture of calm and stressed regimes, the **EM algorithm** alternates between inferring the hidden states and refitting.
"""

QUESTIONS = [
    {"type": "number", "prompt": "A trader wins 60 of 100 trades. What is the standard error of the estimated win rate?", "answer": 0.049, "tol": 0.01,
     "display": "√(0.6 × 0.4 / 100) ≈ 0.049",
     "explanation": "Bernoulli: I(p) = 1/(p(1 − p)), so se = √(p̂(1 − p̂)/n). The 95% interval 0.60 ± 0.10 still includes 50%."},
    {"type": "number", "prompt": "An annualised variance is estimated at 0.04 with standard error 0.004. Using the delta method, what is the standard error of the volatility estimate √v̂?", "answer": 0.01,
     "explanation": "g(v) = √v has g′(v) = 1/(2√v) = 1/(2 × 0.2) = 2.5, so se ≈ 2.5 × 0.004 = 0.01: vol 20% ± 1%."},
    {"type": "number", "prompt": "The MLE of the daily return variance is 0.0004. What is the MLE of the annualised volatility (252 trading days)?", "answer": 0.3175, "tol": 0.005,
     "display": "√0.0004 × √252 ≈ 0.3175",
     "explanation": "Equivariance: the MLE of a function of θ is that function of the MLE. Daily vol 0.02, annualised × √252."},
    {"type": "number", "prompt": "Monthly returns have a per-period Sharpe ratio of 0.5, skewness −1 and kurtosis 6. What is n × Var(SR̂) by the non-normal delta-method formula?", "answer": 1.8125, "tol": 0.002,
     "display": "1 + 0.5 + (5/4)(0.25) = 1.8125",
     "explanation": "1 − γ₃SR + (γ₄ − 1)SR²/4 = 1 + 0.5 + 0.3125. Under normality it would be 1 + 0.25/2 = 1.125: the negative skew and fat tails make the estimate about 27% noisier in standard-error terms."},
    {"type": "number", "prompt": "A return series has sample excess kurtosis 3. What is the method-of-moments estimate of the Student-t degrees of freedom?", "answer": 6,
     "explanation": "κ = 6/(ν − 4), so ν̂ = 4 + 6/3 = 6."},
    {"type": "number", "prompt": "400 trades arrive with an average gap of 0.5 seconds, modelled as exponential waiting times. What is the standard error of the MLE of the arrival rate λ (per second)?", "answer": 0.1,
     "explanation": "λ̂ = 1/x̄ = 2 per second. Fisher information for one observation is 1/λ², so se = λ̂/√n = 2/20 = 0.1."},
    {"type": "choice", "prompt": "What does a large Fisher information tell you?",
     "choices": ["The log-likelihood is sharply curved, so the parameter is estimated precisely", "The model fits the data well",
                 "The MLE is biased", "The data contain outliers"],
     "answer": 0, "explanation": "Fisher information is the expected curvature of the log-likelihood; the asymptotic variance of the MLE is its inverse. It says nothing about whether the model is right."},
    {"type": "choice", "prompt": "When is the parametric bootstrap preferable to the delta method?",
     "choices": ["When the quantity is a complicated function of the fitted model (e.g. a GARCH-implied VaR) and its gradient is painful",
                 "When you don't trust the model", "When the sample is huge", "Never: they always give identical answers"],
     "answer": 0, "explanation": "Both assume the model is right. The parametric bootstrap swaps algebra for simulation, and it also captures some non-linearity that the delta method's linearisation misses. If you don't trust the model, use a nonparametric method."},
]


def _short_vol(n=1260, seed=5):
    """Steady small gains with rare crashes: the shape of a short-volatility strategy."""
    rng = np.random.default_rng(seed)
    x = 0.003 + 0.004 * rng.standard_normal(n)
    x[rng.random(n) < 0.01] -= 0.08
    return x


PROBLEMS = [
    {
        "id": "s1_t_moments",
        "title": "Fat tails by the method of moments",
        "difficulty": "Easy",
        "libs": ["numpy", "scipy.stats"],
        "fn": "t_moments",
        "description": r"""
Fit a Student-t to returns by matching moments. Return a dict:

- `loc`: the sample mean
- `df`: $\hat\nu = 4 + 6/\hat\kappa$, where $\hat\kappa$ = `scipy.stats.kurtosis(x)` (excess kurtosis). If $\hat\kappa \le 0$ the data show no fat tails: return `np.inf`
- `scale`: a t with scale $s$ has variance $s^2\nu/(\nu - 2)$, so $s = \hat\sigma\sqrt{(\hat\nu - 2)/\hat\nu}$ with $\hat\sigma$ = `x.std()` (ddof 0). If `df` is infinite, `scale` is $\hat\sigma$

### Learn
Run it on several samples of the same t(5) and watch $\hat\nu$ jump around: sample kurtosis converges painfully slowly when tails are fat, because a handful of days decide it. Compare with `scipy.stats.t.fit(x)` (maximum likelihood), which is far more stable. Moment estimates are best used as starting values for the MLE.
""",
        "starter": '''import numpy as np
from scipy import stats


def t_moments(x) -> dict:
    # return {"loc": ..., "scale": ..., "df": ...}
    pass
''',
        "solution": '''import numpy as np
from scipy import stats


def t_moments(x) -> dict:
    x = np.asarray(x, dtype=float)
    k = stats.kurtosis(x)
    df = 4 + 6 / k if k > 0 else np.inf
    sd = x.std()
    scale = sd * np.sqrt((df - 2) / df) if np.isfinite(df) else sd
    return {"loc": x.mean(), "scale": scale, "df": df}
''',
        "hints": ["`np.sqrt((df - 2) / df)` is nan when df is infinite, so handle that case before computing the scale."],
        "cases": lambda: [
            {"name": "t(5) returns", "sample": True, "args": (fat_returns(3000, nu=5, seed=1),)},
            {"name": "t(8) returns", "args": (fat_returns(5000, nu=8, seed=2),)},
            {"name": "no fat tails (uniform)", "args": (np.random.default_rng(3).uniform(-0.02, 0.02, 500),)},
        ],
    },
    {
        "id": "s1_sharpe_se",
        "title": "The standard error of a Sharpe ratio",
        "difficulty": "Medium",
        "libs": ["numpy", "scipy.stats"],
        "fn": "sharpe_se",
        "description": r"""
Return the per-period Sharpe ratio of returns `x` and two delta-method standard errors:

- `sharpe`: $\widehat{SR}$ = `x.mean() / x.std(ddof=1)`
- `se_normal`: $\sqrt{(1 + \widehat{SR}^2/2)/n}$, the normal-returns formula
- `se`: $\sqrt{\big(1 - \gamma_3\widehat{SR} + \tfrac{\gamma_4 - 1}{4}\widehat{SR}^2\big)/n}$ with $\gamma_3$ = `stats.skew(x)` and $\gamma_4$ = `stats.kurtosis(x, fisher=False)` (raw kurtosis, 3 for a normal)

### Learn
The second formula comes from the delta method with $g(m, v) = m/\sqrt v$, the gradient $\nabla g = (1/\sigma, -\mu/2\sigma^3)$ and the asymptotic covariance of the sample mean and variance, $\frac1n\begin{pmatrix}\sigma^2 & \mu_3\\ \mu_3 & \mu_4 - \sigma^4\end{pmatrix}$ with central moments $\mu_3, \mu_4$.

For ordinary daily returns the two errors are close, because the per-period Sharpe ratio is small. The third test case is a short-volatility profile: steady gains with a 1%-a-day chance of an 8% crash. Its annualised Sharpe ratio looks spectacular (above 4), and its standard error is about twice what the normal formula claims. Multiply by $\sqrt{252}$ to annualise both numbers.
""",
        "starter": '''import numpy as np
from scipy import stats


def sharpe_se(x) -> dict:
    # return {"sharpe": ..., "se_normal": ..., "se": ...}
    pass
''',
        "solution": '''import numpy as np
from scipy import stats


def sharpe_se(x) -> dict:
    x = np.asarray(x, dtype=float)
    n = len(x)
    sr = x.mean() / x.std(ddof=1)
    g3 = stats.skew(x)
    g4 = stats.kurtosis(x, fisher=False)
    return {"sharpe": sr,
            "se_normal": np.sqrt((1 + sr**2 / 2) / n),
            "se": np.sqrt((1 - g3 * sr + (g4 - 1) / 4 * sr**2) / n)}
''',
        "hints": ["`stats.kurtosis` returns excess kurtosis by default; the formula needs `fisher=False`."],
        "cases": lambda: [
            {"name": "normal daily returns, 4 years", "sample": True, "args": (normal_returns(1008, mu=6e-4, seed=5),)},
            {"name": "fat-tailed daily returns", "args": (fat_returns(2000, mu=5e-4, seed=2),)},
            {"name": "short-volatility profile", "args": (_short_vol(),)},
        ],
    },
    {
        "id": "s1_var_se",
        "title": "How precise is a 99% VaR?",
        "difficulty": "Medium",
        "libs": ["numpy", "scipy.stats"],
        "fn": "var_precision",
        "description": r"""
Under a normal model, the VaR at level `alpha` (a positive loss) is $-(\mu + z_\alpha\sigma)$ with $z_\alpha$ = `stats.norm.ppf(alpha)`. Return a dict with:

- `var`: the MLE, using `x.mean()` and `x.std()` (ddof 0)
- `se_delta`: the delta-method standard error. $\text{Var}\,\hat\mu = \sigma^2/n$, $\text{Var}\,\hat\sigma = \sigma^2/2n$, independent, so $\text{se} = \hat\sigma\sqrt{(1 + z_\alpha^2/2)/n}$
- `se_boot`: the parametric-bootstrap standard error. With `rng = np.random.default_rng(seed)`, draw `sims = rng.normal(mu, sd, size=(n_boot, n))`, compute each row's VaR the same way (row mean, row std with ddof 0), and return their standard deviation (ddof 1)

### Learn
The two answers agree closely: both trust the normal model. With a year of data the 99% VaR's standard error is about 5% of its value, which sounds fine. The catch is that **neither number knows the model might be wrong**. On fat-tailed returns the normal VaR is precisely wrong; the next step estimates VaR without a model and finds a much larger error bar.
""",
        "starter": '''import numpy as np
from scipy import stats


def var_precision(x, alpha: float = 0.01, n_boot: int = 2000, seed: int = 0) -> dict:
    # return {"var": ..., "se_delta": ..., "se_boot": ...}
    pass
''',
        "solution": '''import numpy as np
from scipy import stats


def var_precision(x, alpha: float = 0.01, n_boot: int = 2000, seed: int = 0) -> dict:
    x = np.asarray(x, dtype=float)
    n = len(x)
    z = stats.norm.ppf(alpha)
    mu, sd = x.mean(), x.std()
    rng = np.random.default_rng(seed)
    sims = rng.normal(mu, sd, size=(n_boot, n))
    boot = -(sims.mean(axis=1) + z * sims.std(axis=1))
    return {"var": -(mu + z * sd),
            "se_delta": sd * np.sqrt((1 + z**2 / 2) / n),
            "se_boot": boot.std(ddof=1)}
''',
        "hints": ["`z` is negative for alpha below 0.5, so −(μ + zσ) is a positive loss."],
        "cases": lambda: [
            {"name": "one year of daily returns", "sample": True, "args": (normal_returns(250, seed=1),)},
            {"name": "fat-tailed returns, 4 years", "args": (fat_returns(1000, seed=2),)},
            {"name": "95% VaR", "args": (normal_returns(500, seed=3), 0.05, 1000, 4)},
        ],
    },
]
