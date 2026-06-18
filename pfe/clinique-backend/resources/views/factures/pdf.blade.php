<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <title>Facture #{{ $facture->id }}</title>
    <style>
        * { box-sizing: border-box; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; color: #1a1a1a; margin: 0; padding: 24px; }
        .header { border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 20px; }
        .header h1 { margin: 0; font-size: 22px; color: #2563eb; }
        .header p { margin: 4px 0 0; color: #555; }
        .meta { width: 100%; margin-bottom: 24px; }
        .meta td { vertical-align: top; padding: 0; width: 50%; }
        .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 4px; padding: 12px; }
        .box h3 { margin: 0 0 8px; font-size: 11px; text-transform: uppercase; color: #64748b; }
        .box p { margin: 2px 0; }
        table.items { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        table.items th, table.items td { border: 1px solid #e2e8f0; padding: 8px 10px; text-align: left; }
        table.items th { background: #f1f5f9; font-size: 11px; text-transform: uppercase; color: #475569; }
        table.items td.amount { text-align: right; }
        .totals { width: 100%; }
        .totals td { padding: 4px 0; }
        .totals .label { text-align: right; padding-right: 12px; color: #555; }
        .totals .value { text-align: right; font-weight: bold; width: 120px; }
        .totals .grand { font-size: 14px; color: #2563eb; border-top: 2px solid #2563eb; padding-top: 8px; }
        .etat { display: inline-block; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; }
        .etat--ok { background: #dcfce7; color: #166534; }
        .etat--warn { background: #fef9c3; color: #854d0e; }
        .etat--due { background: #fee2e2; color: #991b1b; }
        .footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Clinique — Facture</h1>
        <p>Facture n° {{ $facture->id }} — émise le {{ $facture->created_at->format('d/m/Y') }}</p>
    </div>

    <table class="meta">
        <tr>
            <td>
                <div class="box">
                    <h3>Patient</h3>
                    <p><strong>{{ $facture->patient->prenom }} {{ $facture->patient->nom }}</strong></p>
                    @if($facture->patient->tel)
                        <p>Tél. : {{ $facture->patient->tel }}</p>
                    @endif
                    @if($facture->patient->adresse)
                        <p>{{ $facture->patient->adresse }}</p>
                    @endif
                </div>
            </td>
            <td style="padding-left: 12px;">
                <div class="box">
                    <h3>Consultation</h3>
                    <p>Rendez-vous n° {{ $facture->rendez_vous_id }}</p>
                    <p>Date : {{ $facture->rendezVous->date->format('d/m/Y') }} à {{ $facture->rendezVous->heure }}</p>
                    <p>Médecin : {{ $facture->rendezVous->medecin->nom ?? '—' }}</p>
                    @if($facture->rendezVous->motif)
                        <p>Motif : {{ $facture->rendezVous->motif }}</p>
                    @endif
                </div>
            </td>
        </tr>
    </table>

    <table class="items">
        <thead>
            <tr>
                <th>Description</th>
                <th class="amount">Montant (DH)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Consultation médicale — RDV du {{ $facture->rendezVous->date->format('d/m/Y') }}</td>
                <td class="amount">{{ number_format((float) $facture->montant, 2, ',', ' ') }}</td>
            </tr>
        </tbody>
    </table>

    @php
        $totalPaye = (float) $facture->paiements->sum('montant');
        $reste = max(0, (float) $facture->montant - $totalPaye);
        $etatClass = match($facture->etat) {
            'payée' => 'etat--ok',
            'partiellement payée' => 'etat--warn',
            default => 'etat--due',
        };
    @endphp

    <table class="totals">
        <tr>
            <td class="label">Total facture</td>
            <td class="value">{{ number_format((float) $facture->montant, 2, ',', ' ') }} DH</td>
        </tr>
        <tr>
            <td class="label">Total payé</td>
            <td class="value">{{ number_format($totalPaye, 2, ',', ' ') }} DH</td>
        </tr>
        <tr>
            <td class="label grand">Reste à payer</td>
            <td class="value grand">{{ number_format($reste, 2, ',', ' ') }} DH</td>
        </tr>
        <tr>
            <td class="label">État</td>
            <td class="value"><span class="etat {{ $etatClass }}">{{ $facture->etat }}</span></td>
        </tr>
    </table>

    @if($facture->paiements->isNotEmpty())
        <h3 style="font-size: 13px; margin: 24px 0 8px;">Historique des paiements</h3>
        <table class="items">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Mode</th>
                    <th class="amount">Montant (DH)</th>
                </tr>
            </thead>
            <tbody>
                @foreach($facture->paiements as $paiement)
                    <tr>
                        <td>{{ $paiement->date->format('d/m/Y') }}</td>
                        <td>{{ $paiement->mode }}</td>
                        <td class="amount">{{ number_format((float) $paiement->montant, 2, ',', ' ') }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    <div class="footer">
        Document généré le {{ now()->format('d/m/Y à H:i') }} — Clinique PFE
    </div>
</body>
</html>
