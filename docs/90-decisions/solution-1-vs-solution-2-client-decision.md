# Solution 1 vs. Solution 2 — Client Concern and Decision Addendum

**Status:** Proposed — pilot approval pending  
**Date:** 2026-12-17  
**Scope:** Six initial users, up to ten company-owned Windows PCs, retirement of on-premises AD DS  
**Decision owner:** Business owner, supported by the implementation owner  
**Related documents:** [Requirements](requirements.md), [Three-solution comparison](cloud-identity-migration-options.md), [Solution 1 architecture](../10-architecture/entra-id-intune-architecture.md), [Solution 2 architecture](../10-architecture/google-workspace-gcpw-architecture.md)

## 1. Executive decision

Prioritize Solution 2 (Google Workspace Business Plus + Google Credential Provider for Windows [GCPW] + Google Windows device management) for a controlled pilot. Retain Solution 1 (Microsoft Entra ID Join + Intune) as the alternative if mandatory endpoint, security, recovery or operational requirements cannot be met economically using Google-native and compatible supplemental controls.

This revises the preferred **pilot candidate**, not the approved production architecture. The [requirements](requirements.md) remain authoritative. No mandatory control is waived by this addendum.

The central distinction is unified **user credentials** versus native Windows **user and device identity**. GCPW can provide centralized corporate Google-account sign-in across all ten PCs; Entra Join provides deeper native Windows integration, device trust, passwordless enterprise authentication and access-policy integration. The latter capabilities have value only when tied to a business requirement.

Neither option requires a customer-managed cloud VM or replacement domain controller. Solution 2 requires neither a Google Cloud Platform project nor Azure infrastructure. Solution 1 does not technically require an Azure resource subscription for Entra Join and Intune alone; the subscription in the existing architecture is a project governance choice. Solution 3 (AVD) remains an exception requiring a separate centralized-desktop business case.

## 2. Client feedback and interpretation

The client stated:

> We're already on **Workspace Business Plus,** which includes Windows sign-in through GCPW and device management. Everyone already works in Google, so one identity and one admin console would keep things simple. It would also avoid new Microsoft licences and the SAML setup/

| Statement | Assessment |
|---|---|
| Business Plus includes GCPW and Windows management | Confirmed by Google documentation [G1]. Verify assignments in the tenant. |
| Google is already the productivity platform | Client-confirmed; supports retaining Google as authoritative directory. |
| One identity | Achievable for Google Workspace and GCPW Windows sign-in. Non-Google applications may require additional accounts or federation. |
| One admin console | Achievable for the primary Google identity and supported Windows management settings. Backup, endpoint protection and remote support may still require separate consoles. |
| Avoid Microsoft licences | No new Microsoft identity or MDM licence required for GCPW. Existing Windows, Office and security entitlements must be verified independently. |
| Avoid SAML setup | Avoids Entra-to-Google federation in the proposed Google-first model. Other SaaS applications may still need SAML/OIDC integration. |

## 3. Authentication architectures

### 3.1 Solution 1 — Entra ID + Intune

```mermaid
flowchart TD
    U[Employee] --> W[Entra-joined Windows PC]
    W --> E[Microsoft Entra ID]
    I[Intune] --> W
    I -->|Compliance signals| E
    E -->|Supported token-based SSO| M[Microsoft and Entra-integrated applications]
    E -->|SAML federation| G[Google Workspace]
    E -->|Supported Conditional Access| M
```

Entra is the authoritative workforce directory. Windows has a native organizational device identity; supported authentication flows use a Primary Refresh Token (PRT) and device/user claims. Intune manages Windows configuration and compliance. Entra Conditional Access evaluates applicable cloud resource access requests, not every local Windows unlock. Google Workspace remains a separate service and account store; SAML federation and lifecycle provisioning must be configured and tested separately. Existing Google sessions, alternate sign-in paths and application-specific behavior require explicit validation. [M1–M3]

### 3.2 Solution 2 — Google Workspace + GCPW

```mermaid
flowchart TD
    U[Employee] --> C[GCPW on Windows PC]
    C --> G[Google Workspace identity and 2SV]
    C -->|Create or associate profile| W[Local Windows account and session]
    G --> S[Gmail, Drive, Docs and approved Google services]
    A[Google Admin Windows management] -->|Policies and device actions| W
    G -.->|App-specific SSO if configured| T[Other SaaS applications]
```

GCPW authenticates against the managed Google account and maintains the associated Windows credentials. After AD retirement, PCs use a workgroup-style configuration rather than native cloud directory membership. Multiple corporate users can sign in to each PC if permitted, but only one user per PC enrolls it into Google Windows device management. Device-level settings apply across users; user-specific enrollment, reassignment and offboarding must be tested. Each user has a local profile on each PC; neither architecture provides roaming profiles by default. [G1–G3]

## 4. Identity and authentication capability comparison

Baseline: Entra ID P1 + Intune Plan 1 (within the proposed Business Premium bundle) versus existing Google Workspace Business Plus with GCPW. Impact labels are qualitative capability gaps, not measured incident probabilities.

| Capability | Solution 1 | Solution 2 | Practical significance |
|---|---|---|---|
| Central workforce identity | Entra | Google Workspace | Both meet the core requirement. |
| Windows sign-in across ten PCs | Native Entra Join | GCPW on every supported PC | Both viable; pilot shared-PC behavior. |
| Google SaaS SSO | Configured federation | Native Google workflow | Google advantage. |
| Windows security principal | Entra-backed | Associated local Windows account | Different local authorization and recovery model. |
| Native Windows device identity | Entra device registration/join | Google management record, not Entra Join | Significant for device-aware access and Windows-native services. |
| Passwordless enterprise Windows sign-in | Windows Hello for Business with suitable hardware/configuration | GCPW requires password; Google cloud passkeys do not provide equivalent Windows sign-in | Material if passwordless Windows authentication is required. [G2, M4] |
| OS-integrated SSO | Entra PRT for supported flows | Google sign-in/SSO; no Entra PRT from GCPW alone | Low immediate impact for Google-centric use; higher for Microsoft applications. [M2] |
| MFA | Entra MFA; WHfB where configured | Google 2SV during applicable online GCPW authentication | Neither implies a fresh cloud MFA challenge at every unlock. |
| Device-aware cloud access | Entra Conditional Access using Intune compliance for supported resources | Full Google Context-Aware Access not included in Business Plus | Material if unmanaged/noncompliant devices must be denied access. [G4, M3] |
| Password changes | Native Entra flows; offline caching still matters | Google-to-local Windows password synchronization | Additional recovery cases for Google. [G3] |
| Offline Windows sign-in | Previously authenticated users may sign in using cached credentials | Subject to GCPW offline-validity configuration and cached credentials | Test expiry, outage and password-reset cases for both. |
| User suspension | Central cloud revocation | Central cloud revocation | Neither guarantees immediate offline local lockout. |
| Shared PCs | Intune shared-device capabilities | Multiple GCPW users; one management enrollment user per PC | Validate enrollment ownership and reassignment. |
| Microsoft 365 / Azure access | Native Entra identity integration | Separate Microsoft identity or supported federation where required | Depends on existing and future Microsoft workloads. |
| Legacy AD protocols and roaming profiles | Not a complete replacement | Not a complete replacement | Common remediation requirement. |

## 5. Material weaknesses and treatment

### 5.1 Device trust and conditional access

Device management and application authorization are distinct. Business Plus can configure Windows settings but does not include the full Google Context-Aware Access entitlement. If corporate Gmail/Drive access must be denied from unmanaged or insecure devices, evaluate eligible Google Enterprise editions or Cloud Identity Premium and verify assignment, supported apps, device signals and commercial terms. Do not assume an edition upgrade is unnecessary or that it exactly replicates Entra compliance.

Entra ID P1 + Intune can enforce compliant-device access for supported Entra-protected resources. For Google Workspace via SAML, validate the actual federation path, browser/device claim support, session lifetime and bypass paths. Do not claim that Entra policies automatically protect every Google API, existing session or direct sign-in. Risk-based Entra Identity Protection controls may require P2; do not attribute them to P1 by default.

### 5.2 Passwordless authentication and credential synchronization

GCPW does not currently support passwordless Windows sign-in [G2]. It synchronizes the Google password with the Windows account [G3]. Test user-initiated password changes, administrator resets, offline devices, lost credentials and local recovery. Use strong 2SV and finite offline validity. Entra Join supports Windows Hello for Business, using device-bound credentials with suitable hardware and deployment policy [M4]. This is an architectural advantage, not a mandatory requirement unless the business approves it as such.

### 5.3 Local authorization, shared devices and offboarding

Google group membership is not automatically equivalent to Windows security groups or traditional domain ACLs. Review local file permissions, local administrators, network shares and application authorization. Do not assume a suspended Google account immediately loses access to an offline Windows session. Define device return, session/token revocation, local account containment and supported remote actions. Apply the same offline-access caveat to Entra.

### 5.4 Endpoint management and security

| Control | Solution 1 capability | Solution 2 treatment |
|---|---|---|
| BitLocker | Policy and Entra recovery-key escrow | Google supports encryption settings; prove central key escrow and retrieval or supply secure alternative. [G5] |
| Local administrator | Standard-user controls and Windows LAPS | Enforce standard users; implement unique automatically rotated support passwords or approved equivalent. |
| Windows updates | Update rings, deadlines and reporting | Validate deadlines, feature upgrade workflow, failure visibility and remediation. |
| Application distribution | Intune MSI/Win32 and other supported deployment types | Validate required MSI/custom settings and any non-MSI installers; repeatable documented installation may meet the requirement. |
| Device replacement | Autopilot where supported and configured | Document Windows preparation, Chrome/GCPW installation, enrollment, apps and restoration; measure actual recovery time. |
| Threat protection | Defender for Business under proposed Business Premium | Verify existing centrally monitored AV/EDR or price compatible supplemental protection. GCPW itself is not EDR. |
| Inventory and response | Intune compliance, inventory and remote actions | Verify device reports, action semantics, offline delivery and alerting. |
| Remote support | Approved support tool; additional licensing may apply | Approved authenticated support tool; additional licensing may apply. |

Do not deploy two competing Windows MDM authorities. Validate vendor support for the exact GCPW, management, security and remote-support combination before deployment. Prefer one supplemental platform where necessary; avoid custom scripts or multiple products that defeat the simplicity objective. [G1, M5–M6]

## 6. Cost and effort reassessment

The earlier documents imposed six Microsoft 365 Business Premium with Teams subscriptions as a common portfolio baseline, including Solution 2. That was a modeling assumption, not a GCPW prerequisite. The client feedback justifies reopening that assumption.

Use incremental costs above the existing Google Workspace subscription, which is retained in both scenarios. The following is an illustration using the existing repository planning prices, not a new vendor quotation. All amounts CAD, pre-tax, six users.

| Item | Solution 1 | Solution 2 |
|---|---:|---:|
| Additional identity/MDM subscription in proposed baseline | $178.80/month (Business Premium bundle including Office and Defender) | $0 for GCPW and Google management, assuming existing eligible assignments |
| Independent backup allowance | $50–100/month | $50–100/month |
| Other Office/security/MDM/access-control licensing | Verify existing rights; avoid double-counting bundle | TBD after entitlement review and gap analysis |
| Baseline implementation | 36–54 hours | 30–46 hours |
| One-time implementation at $125–150/hour | $4,500–8,100 | $3,750–6,900 |
| Routine support estimate from existing design | 3–5 hours/month | 3–6 hours/month |

The existing effort estimates include foundation work and must be re-estimated if the Microsoft baseline or Azure governance scope is removed. Support estimates are not guarantees; benchmark against NFR-04 (approximately four hours/month excluding incidents and projects).

At the original $29.80/user/month planning rate, avoiding six new Business Premium subscriptions saves $178.80/month, $2,145.60/year or $6,436.80 over three years before supplemental costs. This is a gross licensing difference, not net savings or full TCO.

Three-year incremental TCO formula:

`Implementation + 36 × (incremental licences + backup + endpoint tools + support + cloud consumption) + hardware replacement + other approved costs`

Compare equivalent required controls. If extra Google licensing, security tooling and support collectively exceed the Microsoft alternative's incremental cost, revisit the decision. Obtain current Canadian quotations and confirm Office activation rights before procurement. Consider standalone Microsoft licensing alternatives where they meet all selected requirements; Business Premium is not the only possible Entra/Intune licensing model.

## 7. Proposed response to the client

> Your existing Google Workspace Business Plus subscription makes the Google-first solution a strong candidate. GCPW can centralize Windows sign-in across all ten PCs using your existing Google accounts, without introducing Entra ID or Microsoft-to-Google SAML federation.
>
> The distinction is that GCPW integrates Google authentication with local Windows accounts, whereas Entra Join provides native Windows user and device identity. With Google we would have less integrated Windows passwordless authentication, device-based access enforcement, automated provisioning and endpoint security management. Business Plus includes Windows management but not Google's full Context-Aware Access capability.
>
> These differences may not justify additional Microsoft licensing for your environment. I recommend piloting GCPW and Google Windows management on one PC, validating encryption and recovery keys, patching, local administrator controls, endpoint protection, offboarding and device recovery. If the existing subscription and security tools satisfy our requirements, we can proceed with the Google-first approach. If not, we can compare the cost of closing the identified gaps against Entra ID and Intune.

## 8. Pilot acceptance and decision gates

Use one representative user and one non-critical Windows 11 Pro PC, plus a second user for shared-PC testing. Keep the AD server available throughout the pilot and rollback period.

| Test | Requirements reference | Acceptance evidence | Status |
|---|---|---|---|
| Corporate GCPW sign-in and 2SV; reject unapproved domains | IAM-01, IAM-04 | Successful/denied sign-in records | Pending |
| Password change, reset, offline validity and recovery | IAM-11, STB-06 | Test cases and measured continuity | Pending |
| Shared PC sign-in, enrollment ownership and reassignment | END-04, BUS-06 | Two users; policy scope and enrollment records | Pending |
| Account suspension, token revocation, offline containment and remote actions | IAM-10, END-14 | Documented online/offline results and residual risk | Pending |
| Managed/unmanaged cloud access | IAM-14, SEC-01 | Test required access rules; price eligible upgrade if needed | Pending |
| BitLocker encryption and central key retrieval | END-05 | Successful recovery test with authorized administrator | Pending |
| Antivirus/EDR, firewall and alert routing | END-06, SEC-03 | Central status and test alert | Pending |
| Update enforcement and failure reporting | END-07, END-08 | Patch evidence and exception handling | Pending |
| Standard user and managed support administrator | END-09, END-10 | Elevation restrictions and unique credential rotation evidence | Pending |
| Required software, Office activation and peripherals | END-12, END-16, APP-04, APP-05 | Application and peripheral acceptance results | Pending |
| Replacement-PC provisioning and data restoration | BUS-04, END-17, DAT-07 | Measured rebuild/restore; compare approved recovery objectives | Pending |
| Backup and administrative recovery | IAM-06, DAT-04, DAT-07 | Sample restore and separately protected emergency accounts | Pending |
| AD dependency removal | DIS-02–06, APP-03, NET-02–03 | GPO and dependency register; controlled shutdown test before final retirement | Pending |
| Three-year cost and support assessment | CST-01, CST-05, NFR-04 | Updated cost register and operating procedure | Pending |

**Go:** All mandatory controls pass or have formally approved risk waivers; cost, support effort, recovery and user experience are acceptable.

**Conditional go:** A supported supplemental control or Google entitlement upgrade resolves a defined gap; re-test and approve incremental TCO before rollout.

**No-go:** A mandatory control cannot be satisfied or accepted; a required application depends on unresolved AD services; or the supplemental operating model is more costly/complex than the Microsoft alternative. Reassess Solution 1 or remediate the dependency first.

## 9. Open decisions

Existing Office, Windows, security, backup and support licences; actual GPO/server-role dependencies; shared-PC assignment model; required device-based access restrictions; cyber-insurance obligations; recovery objectives; and final three-year TCO remain unverified. No production rollout or domain controller retirement is authorized by this document.

## 10. Official references

Product documentation checked on 2026-12-17. Verify tenant-specific entitlements, support and commercial terms again before procurement.

- **G1** — Google: [Enhanced desktop security for Windows](https://knowledge.workspace.google.com/admin/devices/overview-enhanced-desktop-security-for-windows).
- **G2** — Google: [FAQ for GCPW](https://knowledge.workspace.google.com/admin/devices/faq-for-gcpw).
- **G3** — Google: [Prepare to install GCPW](https://knowledge.workspace.google.com/admin/devices/prepare-to-install-gcpw) and [installation instructions](https://knowledge.workspace.google.com/admin/devices/install-google-credential-provider-for-windows).
- **G4** — Google: [Context-Aware Access and supported editions](https://knowledge.workspace.google.com/admin/security/protect-your-business-with-context-aware-access).
- **G5** — Google: [Configure BitLocker](https://knowledge.workspace.google.com/admin/devices/configure-bitlocker-on-windows-10-or-11-devices).
- **M1** — Microsoft: [Entra joined devices](https://learn.microsoft.com/en-us/entra/identity/devices/concept-directory-join).
- **M2** — Microsoft: [Primary Refresh Token](https://learn.microsoft.com/en-us/entra/identity/devices/concept-primary-refresh-token).
- **M3** — Microsoft: [Require device compliance with Conditional Access](https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-device-compliance).
- **M4** — Microsoft: [Plan Windows Hello for Business](https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/hello-planning-guide).
- **M5** — Microsoft: [Cloud-native Windows endpoints with Intune](https://learn.microsoft.com/en-us/intune/solutions/cloud-native-endpoints/cloud-native-windows-endpoints).
- **M6** — Microsoft: [Windows LAPS with Intune](https://learn.microsoft.com/en-us/mem/intune/protect/windows-laps-overview).

**Conclusion:** GCPW is a viable centralized Windows authentication solution for this Google-centric business. Prefer it if the pilot proves that mandatory security, endpoint management, recovery and operational outcomes can be met without disproportionate supplemental complexity. Entra ID + Intune remains the stronger native Windows control plane, not an automatic business requirement.
