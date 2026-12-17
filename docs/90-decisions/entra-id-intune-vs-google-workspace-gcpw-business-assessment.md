# Microsoft Entra ID + Intune vs. Google Workspace + GCPW: Business Assessment

**Status:** Proposed — pilot approval pending  
**Date:** 2026-12-17  
**Scope:** Six initial users, up to ten company-owned Windows PCs, retirement of on-premises AD DS  
**Decision owner:** Business owner, supported by the implementation owner  
**Related documents:** [Requirements](requirements.md), [Three-solution comparison](cloud-identity-migration-options.md), [Microsoft Entra ID + Intune architecture](../10-architecture/entra-id-intune-architecture.md), [Google Workspace + GCPW architecture](../10-architecture/google-workspace-gcpw-architecture.md)

## 1. Executive decision

Prioritize the Google Workspace + GCPW + Windows device-management approach for a controlled pilot. Retain Microsoft Entra ID Join + Intune as the alternative if mandatory endpoint, security, recovery or operational requirements cannot be met economically using Google-native and compatible supplemental controls.

This revises the preferred **pilot candidate**, not the approved production architecture. The [requirements](requirements.md) remain authoritative. No mandatory control is waived by this addendum.

The central distinction is unified **user credentials** versus native Windows **user and device identity**. GCPW can provide centralized corporate Google-account sign-in across all ten PCs; Entra Join provides deeper native Windows integration, device trust, passwordless enterprise authentication and access-policy integration. The latter capabilities have value only when tied to a business requirement.

Neither option requires a customer-managed cloud VM or replacement domain controller. The Google Workspace + GCPW approach requires neither a Google Cloud Platform project nor Azure infrastructure. Microsoft Entra ID Join + Intune does not technically require an Azure resource subscription on its own; any subscription is a separate governance choice. This assessment focuses on the two workstation identity and management approaches.

## 2. Business reassessment

The comparison should reflect the organization’s existing platform investments, licensing entitlements, Windows-management needs, application integrations, support model, and tolerance for operational complexity. Validate the current tenant and application requirements before selecting a pilot; do not assume a specific license, integration, or cost saving without confirming it.

| Decision factor | Assessment |
|---|---|
| Existing platform investment | Confirm which identity, collaboration, Office, endpoint-security, and backup services are already licensed and actively used. Compare incremental costs above those entitlements. |
| Windows identity | GCPW connects Google authentication with local Windows accounts. Entra Join provides native Windows user and device identity. Select according to the required sign-in and device-trust capabilities. |
| Administration | Compare the consoles and operating procedures needed for identity, Windows management, endpoint protection, backup, and remote support. |
| Application integration | Inventory SaaS applications and determine whether they require SAML/OIDC federation, separate accounts, or automated provisioning. |
| Operating cost | Compare licensing, supplemental controls, implementation, and routine support over the planning period. Verify Office and security rights independently. |
### 2.1 Assessment of the Google-first proposal

| Consideration | Assessment | Tenant or pilot check |
|---|---|---|
| Existing Workspace Business Plus entitlement | Google lists Business Plus as an edition that supports GCPW with Windows device management. This makes the Google-first path technically available; it does not confirm that licenses are assigned or settings are enabled in this tenant. [G3] | Verify the assigned edition, GCPW configuration, Windows-management enrollment, and device/user limits in the Admin console. |
| One identity | Google Workspace can remain the authoritative user directory for Google services and GCPW sign-in. GCPW associates that Google identity with a local Windows profile; the PC does not become Entra-joined. Other SaaS and Microsoft services still need their own SSO, provisioning, or account arrangements. [G1-G3] | Inventory required apps and test sign-in, account provisioning, password recovery, and offboarding for each. |
| One admin console | Google Admin can configure GCPW and supported Windows-management settings for enrolled devices. Endpoint protection, backup, remote support, Microsoft services, and some application controls may still require separate consoles and operating procedures. [G1] | List each admin task, its console and owner, then confirm the resulting support process is acceptable. |
| Avoid new Microsoft licensing | GCPW does not require Entra ID or Intune licenses solely to provide Google-based Windows sign-in and supported Google Windows management. This does not remove licenses needed for Office, Windows, Microsoft apps, or required security controls. Supplemental Google editions or endpoint tools may also add cost. [G1, G3] | Verify current entitlements and compare the incremental Microsoft licenses avoided with any Google upgrades, endpoint tools, implementation, and support costs. |
| Avoid SAML setup | In the Google-first design, Entra-to-Google SAML federation is not required. SAML/OIDC may still be needed for other SaaS applications or a future Microsoft identity integration. | Confirm each application authentication method and test the approved sign-in path; do not assume all federation work disappears. |
## 3. Authentication architectures

### 3.1 Microsoft Entra ID + Intune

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

### 3.2 Google Workspace + GCPW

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

### 3.3 Google account, Windows profile, and device lifecycle

The lifecycle below highlights profile association, password synchronization, offline sign-in, and local-account cleanup. The pilot should confirm the profile and recovery steps on a representative PC. [G2, G3, G6, G7]

```mermaid
flowchart TD
    A[Provision managed Google account] --> B[Install and configure GCPW]
    B --> C[User completes first sign-in online]
    C --> D{Matching Windows profile exists?}
    D -->|Yes| E[Associate Google account with existing profile]
    D -->|No| F[Create new Windows profile and migrate required data]
    E --> G[Enroll device and apply supported Windows settings]
    F --> G
    G --> H[User works online or within configured offline validity]
    H --> I[Google password changes]
    I --> J[Next online sign-in synchronizes Windows credential]
    J --> H
    H --> K[Offboard user: suspend account and revoke sessions]
    K --> L[Contain online access; assess offline local access]
    L --> M[Disable or remove local Windows account]
    M --> N[Retain or securely remove profile data; unenroll device]
```

## 4. Identity and authentication capability comparison

Baseline: Entra ID P1 + Intune Plan 1 (within the proposed Business Premium bundle) versus Google Workspace with GCPW. Impact labels are qualitative capability gaps, not measured incident probabilities.

| Capability | Microsoft Entra ID + Intune | Google Workspace + GCPW | Practical significance |
|---|---|---|---|
| Central workforce identity | Entra | Google Workspace | Both meet the core requirement. |
| Windows sign-in across ten PCs | Native Entra Join | GCPW on every supported PC | Both viable; pilot shared-PC behavior. |
| Google SaaS SSO | Configured federation | Native Google workflow | Google advantage. |
| Windows security principal | Entra-backed | Associated local Windows account | Different local authorization and recovery model. |
| Native Windows device identity | Entra device registration/join | Google management record, not Entra Join | Significant for device-aware access and Windows-native services. |
| Passwordless enterprise Windows sign-in | Windows Hello for Business with suitable hardware/configuration | GCPW requires password; Google cloud passkeys do not provide equivalent Windows sign-in | Material if passwordless Windows authentication is required. [G2, M4] |
| OS-integrated SSO | Entra PRT for supported flows | Google sign-in/SSO; no Entra PRT from GCPW alone | Low immediate impact for Google-centric use; higher for Microsoft applications. [M2] |
| MFA | Entra MFA; WHfB where configured | Google 2SV during applicable online GCPW authentication | Neither implies a fresh cloud MFA challenge at every unlock. |
| Device-aware cloud access | Entra Conditional Access using Intune compliance for supported resources | Access depends on the Google Workspace edition and assigned entitlements | Material if unmanaged/noncompliant devices must be denied access. [G4, M3] |
| Password changes | Native Entra flows; offline caching still matters | Google-to-local Windows password synchronization | Additional recovery cases for Google. [G3] |
| Offline Windows sign-in | Previously authenticated users may sign in using cached credentials | Subject to GCPW offline-validity configuration and cached credentials | Test expiry, outage and password-reset cases for both. |
| User suspension | Central cloud revocation | Central cloud revocation | Neither guarantees immediate offline local lockout. |
| Shared PCs | Intune shared-device capabilities | Multiple GCPW users; one management enrollment user per PC | Validate enrollment ownership and reassignment. |
| Microsoft 365 / Azure access | Native Entra identity integration | Separate Microsoft identity or supported federation where required | Depends on existing and future Microsoft workloads. |
| Legacy AD protocols and roaming profiles | Not a complete replacement | Not a complete replacement | Common remediation requirement. |

## 5. Capability gaps and how to address them

### 5.1 Device trust and conditional access

Device management and application authorization are distinct. Google Workspace Windows-management and Context-Aware Access capabilities depend on the subscribed edition and assigned entitlements. If corporate Gmail/Drive access must be denied from unmanaged or insecure devices, evaluate eligible Google Enterprise editions or Cloud Identity Premium and verify assignment, supported apps, device signals and commercial terms. Do not assume an edition upgrade is unnecessary or that it exactly replicates Entra compliance.

Entra ID P1 + Intune can enforce compliant-device access for supported Entra-protected resources. For Google Workspace via SAML, validate the actual federation path, browser/device claim support, session lifetime and bypass paths. Do not claim that Entra policies automatically protect every Google API, existing session or direct sign-in. Risk-based Entra Identity Protection controls may require P2; do not attribute them to P1 by default.

### 5.2 Passwordless authentication and credential synchronization

GCPW does not currently support passwordless Windows sign-in [G2]. It synchronizes the Google password with the Windows account [G3]. Test user-initiated password changes, administrator resets, offline devices, lost credentials and local recovery. Use strong 2SV and finite offline validity. Entra Join supports Windows Hello for Business, using device-bound credentials with suitable hardware and deployment policy [M4]. This is an architectural advantage, not a mandatory requirement unless the business approves it as such.

### 5.3 Local authorization, shared devices and offboarding

Google group membership is not automatically equivalent to Windows security groups or traditional domain ACLs. Review local file permissions, local administrators, network shares and application authorization. Do not assume a suspended Google account immediately loses access to an offline Windows session. Define device return, session/token revocation, local account containment and supported remote actions. Apply the same offline-access caveat to Entra.

### 5.4 Endpoint management and security

| Control | Microsoft Entra ID + Intune | Google Workspace + GCPW |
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

## 6. Pilot acceptance and decision gates

Use one representative user and one non-critical Windows 11 Pro PC, plus a second user for shared-PC testing. Keep the AD server available throughout the pilot and rollback period.

| Test | Requirements reference | Acceptance evidence | Status |
|---|---|---|---|
| Corporate GCPW sign-in and 2SV; reject unapproved domains | IAM-01, IAM-04 | Successful/denied sign-in records | Pending |
| Password change, reset, offline validity and recovery | IAM-11, STB-06 | Verify sync timing, online sign-in requirement, reset path, lockout recovery, and continuity. [G2, G3] | Pending |
| Existing Windows profile association and data continuity | DIS-08, MIG-04, MIG-05 | Confirm whether GCPW associates the current profile or creates a new one; verify files, settings, application access, and rollback. [G3] | Pending |
| First sign-in on a new or rebuilt PC during an internet outage | BUS-04, MIG-01, STB-06 | Test first-time sign-in with and without connectivity; document prerequisites and a workable recovery path. [G2, G3] | Pending |
| Shared PC sign-in, enrollment ownership and reassignment | END-04, BUS-06 | Two users; policy scope and enrollment records | Pending |
| Account suspension, token revocation, offline containment and remote actions | IAM-10, END-14 | Documented online/offline results and residual risk | Pending |
| GCPW removal and offboarding cleanup | IAM-10, DAT-08, MIG-08 | After uninstall, verify local account disablement/removal, profile ownership, file retention, and device unenrollment. [G6] | Pending |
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

**No-go:** A mandatory control cannot be satisfied or accepted; a required application depends on unresolved AD services; or the supplemental operating model is more costly/complex than the Microsoft alternative. Reassess Microsoft Entra ID + Intune or remediate the dependency first.

### 6.1 Pilot decision flow

Use this flow to apply the acceptance gates. A Google-first rollout proceeds only after mandatory requirements pass and the operating cost and support model are acceptable.

```mermaid
flowchart TD
    A[Confirm mandatory requirements and AD dependencies] --> B[Run Google Workspace + GCPW pilot]
    B --> C{All mandatory controls pass?}
    C -->|Yes| D{Three-year cost and support are acceptable?}
    D -->|Yes| E[Approve Google Workspace + GCPW rollout]
    D -->|No| H[Compare with Microsoft Entra ID + Intune]
    C -->|No| F{Can supported Google controls close the gaps?}
    F -->|Yes| G[Remediate and repeat affected tests]
    G --> C
    F -->|No| H
    H --> I{Unresolved AD dependency?}
    I -->|Yes| J[Pause rollout and resolve dependency]
    I -->|No| K[Select Entra ID + Intune if it meets requirements and cost]
```

## 7. Open decisions

Existing Office, Windows, security, backup and support licences; actual GPO/server-role dependencies; shared-PC assignment model; required device-based access restrictions; cyber-insurance obligations; recovery objectives; and final three-year TCO remain unverified. No production rollout or domain controller retirement is authorized by this document.

## 8. Official references

Product documentation checked on 2026-12-17. Verify tenant-specific entitlements, support and commercial terms again before procurement.

- **G1** — Google: [Enhanced desktop security for Windows](https://knowledge.workspace.google.com/admin/devices/overview-enhanced-desktop-security-for-windows).
- **G2** — Google: [FAQ for GCPW](https://knowledge.workspace.google.com/admin/devices/faq-for-gcpw).
- **G3** — Google: [Prepare to install GCPW](https://knowledge.workspace.google.com/admin/devices/prepare-to-install-gcpw) and [installation instructions](https://knowledge.workspace.google.com/admin/devices/install-google-credential-provider-for-windows).
- **G4** — Google: [Context-Aware Access and supported editions](https://knowledge.workspace.google.com/admin/security/protect-your-business-with-context-aware-access).
- **G5** — Google: [Configure BitLocker](https://knowledge.workspace.google.com/admin/devices/configure-bitlocker-on-windows-10-or-11-devices).
- **G6** — Google: [Uninstall GCPW](https://knowledge.workspace.google.com/admin/devices/uninstall-google-credential-provider-for-windows).
- **G7** — Google: [Associate Google Accounts with existing Windows profiles](https://knowledge.workspace.google.com/admin/devices/associate-google-accounts-with-existing-windows-profiles).
- **M1** — Microsoft: [Entra joined devices](https://learn.microsoft.com/en-us/entra/identity/devices/concept-directory-join).
- **M2** — Microsoft: [Primary Refresh Token](https://learn.microsoft.com/en-us/entra/identity/devices/concept-primary-refresh-token).
- **M3** — Microsoft: [Require device compliance with Conditional Access](https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-device-compliance).
- **M4** — Microsoft: [Plan Windows Hello for Business](https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/hello-planning-guide).
- **M5** — Microsoft: [Cloud-native Windows endpoints with Intune](https://learn.microsoft.com/en-us/intune/solutions/cloud-native-endpoints/cloud-native-windows-endpoints).
- **M6** — Microsoft: [Windows LAPS with Intune](https://learn.microsoft.com/en-us/mem/intune/protect/windows-laps-overview).

**Conclusion:** GCPW is a viable centralized Windows authentication solution for this Google-centric business. Prefer it if the pilot proves that mandatory security, endpoint management, recovery and operational outcomes can be met without disproportionate supplemental complexity. Entra ID + Intune remains the stronger native Windows control plane, not an automatic business requirement.
