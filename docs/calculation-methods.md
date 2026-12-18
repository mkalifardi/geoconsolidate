# Calculation methods — v0.1

All equations below describe the initial index.html implementation. Length in m, stress in kPa, unit weight in kN/m³, Cv and Ch in m²/year, time in days, settlement in mm. Band drain dimensions are entered in mm.

## 1. Load geometry
Uniform pressure q over rectangle L × W, square W × W, circle radius R, or infinite strip width W. Coordinates originate at footprint centre. Embankment pressure inside the rectangular footprint is q(x,y)=γb hb + γf max(0,min(h, d/m)), where d=min(L/2−|x|,W/2−|y|), m=horizontal/vertical slope ratio. Outside, q=0. Service pressure is uniform over the same footprint. Finite loads are integrated on midpoint cells (64 divisions along length; 20–64 across width). Cell force = q A.

## 2. Vertical stress
Boussinesq point-load kernel integrated over cells:
 
$$\Delta\sigma_z=\sum_j \frac{3q_j A_j z^3}{2\pi[(x-x_j)^2+(y-y_j)^2+z^2]^{5/2}}.$$

For an infinite strip, let b=W/2 and f(v)=atan(v/z)+vz/(v²+z²). Then Δσz=q[f(b−y)−f(−b−y)]/π. Finite-area midpoint integration requires mesh convergence checks, particularly near the surface.

## 3. Initial stress
At each sublayer midpoint, total stress is cumulative overburden plus half the sublayer self-weight. Hydrostatic u=γw max(0,z−GWL). Effective stress σ'=σ−u. The code rejects nonpositive effective stress. Layers are split at groundwater and PVD tip depths; supplied unit weights are treated as total unit weights.

## 4. Primary settlement
Preconsolidation stress pc=OCR × σ'. For a positive stress increment d, final stress sf=σ'+d:

$$S=\frac{1000H}{1+e_0}\left[C_r\log_{10}\frac{\min(s_f,p_c)}{\sigma'}+C_c\max(0,\log_{10}\frac{s_f}{p_c})\right].$$

NC is OCR=1. Noncompressible layers contribute zero settlement but retain overburden. Service and preload ultimate settlements are evaluated separately. No unloading/reloading path is simulated.

## 5. Vertical consolidation
Tv=Cv(t/365)/Hdr². Hdr is the original layer thickness for single drainage, half for double drainage; splitting a layer does not shorten this assigned path. For Tv<0.05, Uv≈2√(Tv/π); otherwise use 15 terms of

$$U_v=1-\sum_{j=0}^{\infty}\frac{8}{\pi^2(2j+1)^2}\exp[-(2j+1)^2\pi^2T_v/4].$$

## 6. Radial consolidation
Influence diameter de=1.05s (triangular) or 1.128s (square). Equivalent band drain diameter dw=2(w+t)/π, with band dimensions converted to m. Define n=de/dw, smear ratio sm=ds/dw and permeability ratio kr=kh/ks.

$$F=\ln(n/s_m)+k_r\ln(s_m)-0.75$$

$$U_r=1-\exp[-8C_h(t/365)/(d_e^2F)].$$

This is a simplified large-n Hansbo resistance formulation without well resistance. Ur=0 for untreated sublayers or observation points outside the footprint. Require F>0 and smear diameter smaller than influence diameter.

## 7. Combined consolidation and loading ramp
Carrillo: U=1−(1−Uv)(1−Ur). Divide planned ramp duration into 20 equal increments, applied at their time midpoints. Settlement increment i equals S(iΔσ/20)−S((i−1)Δσ/20). Superpose increment × U(elapsed time since increment); response is zero before loading. Report S at ramp+hold and weighted U=S(t)/Sultimate. Remaining primary settlement=Sultimate−S(t), under unchanged preload, NOT post-removal residual.

## 8. PVD quantities
Cell area s²√3/2 for triangular and s² for square. N=ceil(footprint area/cell area); total penetration=N×depth. This is an estimate, not a surveyed layout. Infinite-strip quantities are undefined.

## 9. Sensitivity
One-at-a-time parameter sweeps recalculate the entire analytical model. They are deterministic screening scenarios, not confidence intervals or an optimization.

## 10. Asaoka
Interpolate observations to equal time intervals within a user-selected constant-load window. Fit Sn=a+bSn−1 by ordinary least squares. Ultimate=a/(1−b). Require at least four pairs, 0≤b<1 and ultimate≥latest measured settlement. U=latest/ultimate. Results depend strongly on window selection, interpolation and load history; no automatic acceptance decision is made.

## Conventional hyperbolic observational method
For reference day d0 and cumulative settlement S0, define t=d-d0 and s=S-S0. For positive t and s within the selected constant-load window, ordinary least squares fits t/s=a+bt. The cumulative ultimate is S0+1/b, remaining settlement is ultimate minus latest observed cumulative settlement, and incremental settlement ratio is (S-S0)/(ultimate-S0). Coefficients must be positive and ultimate must not be below any selected observation. At least four positive observations are required; zero/negative increments are excluded and counted. The cumulative observed/ultimate ratio is shown for comparison with Asaoka and does not establish primary consolidation. No equal interval interpolation is needed. R² describes transformed-space fit only. Constant loading and an appropriate datum must be confirmed by the user. Modified Tan combined-flow procedure is not implemented; see #14. Synthetic reference a=0.1 d/mm, b=0.002/mm gives 500 mm incremental ultimate. Field validation pending.

## Experimental spatial profile estimation (v0.4.6)
For compatible, explicitly correlated ordered layers, each borehole i is at plan distance d_i from the evaluation point. Away from an exact location, w_i = d_i^(-2) / sum_j d_j^(-2). Layer thickness H, total unit weight, e0, Cc, Cr, OCR, Cv, Ch, groundwater depth and water unit weight are linearly averaged with the same weights. Layer names/types/drainage/compressibility flags must match; categorical values are never averaged. The cumulative layer boundary depth equals the sum of weighted thicknesses. Exact coordinates recover the measured profile. Source duplicate coordinates and unmatched sequences block estimation; no fallback to a different profile. Convex-hull interior points are labeled interpolated, exterior estimates are opt-in and bounded to observed parameter ranges, not trend extrapolations. See [Esri IDW method and limitations](https://pro.arcgis.com/en/pro-app/3.4/tool-reference/3d-analyst/idw.htm). Ground elevation differences are not modeled.

For each local profile, the unchanged primary compression and radial/vertical drainage engine evaluates the same applied load at the observation coordinates, splits layers at local GWL and the fixed PVD tip, and uses local H, Cv and Ch. The compressible thickness within PVD is the sum of overlap of compressible layers with [0, design depth] only if active and inside the load footprint. The remainder is not within radial treatment; vertical consolidation still applies. The deepest modeled compressible boundary is reported as context rather than a recommended drain depth. No spatially variable PVD sizing or heterogeneous stress kernel is implemented. IDW parameter mixing is a screening hypothesis requiring independent verification and validation.
