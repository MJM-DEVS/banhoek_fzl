import React, { useMemo, useState } from 'react';
import { YearConfig, YearResult } from '../types';
import { calculateYearResult, formatCurrency } from '../utils/calculation';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Info, Download, Loader2, AlertCircle } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

interface SummaryProps {
  configs: YearConfig[];
  isKMU: boolean;
  onKMUChange: (val: boolean) => void;
}

export const Summary: React.FC<SummaryProps> = ({ configs, isKMU, onKMUChange }) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  
  const results: YearResult[] = useMemo(() => {
    const computed = configs.map(c => calculateYearResult(c, isKMU));
    // Sort chronologically
    return computed.sort((a, b) => a.year - b.year);
  }, [configs, isKMU]);

  const totalGrant = results.reduce((sum, r) => sum + r.grantAmount, 0);
  const totalPersonnel = results.reduce((sum, r) => sum + r.breakdown.personnelBase, 0);
  const totalContractor = results.reduce((sum, r) => sum + r.breakdown.contractorBase, 0);
  const totalEquipment = results.reduce((sum, r) => sum + r.breakdown.equipmentBase, 0);
  const totalBase = results.reduce((sum, r) => sum + r.baseAmount, 0);

  const chartData = results.map(r => ({
    name: `${r.year}`,
    Personal: Math.round(r.breakdown.personnelBase),
    Dienstleister: Math.round(r.breakdown.contractorBase),
    Sachkosten: Math.round(r.breakdown.equipmentBase),
    Forschungszulage: Math.round(r.grantAmount),
  }));

  const showKMUSwitch = configs.some(c => c.year >= 2024);

  const handleDownloadPDF = async () => {
    setPdfError(null);

    // Check for duplicate years
    const years = configs.map(c => c.year);
    const uniqueYears = new Set(years);
    if (years.length !== uniqueYears.size) {
      setPdfError("Fehler: Ein Jahr wurde mehrfach ausgewählt. Bitte korrigieren Sie die Auswahl.");
      return;
    }

    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    
    try {
        const input = document.getElementById('pdf-report-content');
        if (!input) {
            throw new Error('Report element not found');
        }

        // Ensure fonts are loaded
        await document.fonts.ready;
        await new Promise(resolve => setTimeout(resolve, 300));

        const canvas = await html2canvas(input, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff',
            logging: false,
            width: 794,
            height: 1123,
            windowWidth: 794,
            windowHeight: 1123,
            onclone: (clonedDoc) => {
                const el = clonedDoc.getElementById('pdf-report-content');
                if (el) {
                    el.style.display = 'block';
                }
            }
        });

        const imgData = canvas.toDataURL('image/png');
        
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        
        const dateStr = new Date().toISOString().split('T')[0];
        pdf.save(`Banhoek_Forschungszulage_Analyse_${dateStr}.pdf`);

    } catch (error) {
        console.error('PDF Generation failed', error);
        alert('Beim Erstellen des PDFs ist leider ein Fehler aufgetreten.');
    } finally {
        setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden sticky top-8">
      {/* Header */}
      <div className="bg-brand-dark p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10 pointer-events-none"></div>
        <h3 className="text-brand-beige opacity-80 text-sm font-medium mb-2 uppercase tracking-widest">Ihre potenzielle Forschungszulage</h3>
        <div className="text-5xl font-bold text-white mb-2 tracking-tight">
          {formatCurrency(totalGrant)}
        </div>
        <div className="inline-block bg-white/10 px-3 py-1 rounded-full text-xs font-medium text-white/90 backdrop-blur-sm">
          Steuerfreie Erstattung
        </div>
      </div>

      <div className="p-8 space-y-8">
        
        {/* KMU Toggle */}
        {showKMUSwitch && (
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <div className="flex items-start mb-4">
               <div className="flex-1">
                <h4 className="text-sm font-bold text-gray-900 flex items-center">
                    Unternehmensgröße
                    <div className="relative group ml-2">
                        <Info size={14} className="text-gray-400 cursor-help"/>
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-56 bg-brand-dark text-white text-xs p-3 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none leading-relaxed">
                            KMU (Kleine und mittlere Unternehmen) erhalten ab 2025 eine erhöhte Förderquote von 35% auf die Bemessungsgrundlage (statt 25%).
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 bg-brand-dark rotate-45"></div>
                        </div>
                    </div>
                </h4>
                <p className="text-xs text-gray-500 mt-1">Relevant für die Förderquote ab 2024/2025</p>
               </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
               <label className={`relative flex flex-col items-center p-3 border rounded-lg cursor-pointer transition-all ${isKMU ? 'bg-white border-black shadow-sm ring-1 ring-black' : 'border-gray-200 hover:bg-white hover:border-gray-300'}`}>
                  <input 
                    type="radio" 
                    name="kmu" 
                    className="sr-only"
                    checked={isKMU}
                    onChange={() => onKMUChange(true)}
                  />
                  <span className={`text-sm font-semibold ${isKMU ? 'text-black' : 'text-gray-600'}`}>KMU</span>
                  <span className="text-[10px] text-gray-400 mt-0.5">&lt; 250 MA &amp; &lt; 50M Umsatz</span>
               </label>
               <label className={`relative flex flex-col items-center p-3 border rounded-lg cursor-pointer transition-all ${!isKMU ? 'bg-white border-black shadow-sm ring-1 ring-black' : 'border-gray-200 hover:bg-white hover:border-gray-300'}`}>
                  <input 
                    type="radio" 
                    name="kmu" 
                    className="sr-only"
                    checked={!isKMU}
                    onChange={() => onKMUChange(false)}
                  />
                  <span className={`text-sm font-semibold ${!isKMU ? 'text-black' : 'text-gray-600'}`}>Großunternehmen</span>
                  <span className="text-[10px] text-gray-400 mt-0.5">Nicht KMU</span>
               </label>
            </div>
          </div>
        )}

        {/* Chart Base Breakdown */}
        <div>
          <h4 className="text-sm font-bold text-gray-900 mb-4">Bemessungsgrundlage (Zusammensetzung)</h4>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{top: 10, right: 0, bottom: 0, left: -20}} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 11, fill: '#6b7280', fontWeight: 500}} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 10, fill: '#9ca3af'}} 
                  tickFormatter={(val) => `${val/1000}k`}
                />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  labelStyle={{color: '#111827', fontWeight: 'bold', marginBottom: '0.5rem'}}
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', padding: '12px'}}
                  cursor={{fill: '#f9fafb'}}
                />
                <Legend 
                    wrapperStyle={{paddingTop: '20px', fontSize: '12px'}} 
                    iconType="circle"
                />
                <Bar dataKey="Personal" stackId="a" fill="#111827" radius={[0, 0, 0, 0]} name="Personal" />
                <Bar dataKey="Dienstleister" stackId="a" fill="#9ca3af" radius={[0, 0, 0, 0]} name="Dienstleister" />
                <Bar dataKey="Sachkosten" stackId="a" fill="#e5e7eb" radius={[4, 4, 0, 0]} name="Sachkosten" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detail List */}
        <div>
           <h4 className="text-sm font-bold text-gray-900 mb-4 flex justify-between items-end">
             <span>Forschungszulage Details</span>
           </h4>
           <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
             {results.map((r) => (
               <div key={r.year} className="flex justify-between items-center p-4 bg-white hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900">Jahr {r.year}</span>
                    <span className="text-xs text-gray-400">Bemessung: {formatCurrency(r.baseAmount)}</span>
                  </div>
                  <span className="font-bold text-brand-blueText">{formatCurrency(r.grantAmount)}</span>
               </div>
             ))}
             <div className="flex justify-between items-center p-4 bg-gray-50">
                <span className="text-sm font-bold text-gray-900">Gesamt</span>
                <span className="font-bold text-gray-900">{formatCurrency(totalGrant)}</span>
             </div>
           </div>
        </div>

        {/* CTA */}
        <div className="pt-2 space-y-3">
           <a 
             href="https://www.banhoek-consulting.de/termin-vereinbaren"
             target="_blank"
             rel="noopener noreferrer"
             className="w-full bg-black hover:bg-gray-800 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-[1.02] shadow-lg flex items-center justify-center text-sm no-underline"
           >
              Kostenlose Potenzialanalyse buchen
           </a>
           
           {pdfError && (
             <div className="flex items-center p-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg animate-in fade-in slide-in-from-top-1">
               <AlertCircle size={16} className="mr-2 flex-shrink-0" />
               {pdfError}
             </div>
           )}
           
           {/* PDF Download Ghost Button */}
           <button 
            onClick={handleDownloadPDF}
            disabled={isGeneratingPdf}
            className="w-full bg-white hover:bg-gray-50 border border-gray-200 text-gray-600 font-medium py-3 px-6 rounded-xl transition-colors flex items-center justify-center text-xs group"
           >
             {isGeneratingPdf ? (
               <Loader2 size={16} className="mr-2 animate-spin" />
             ) : (
               <Download size={16} className="mr-2 text-gray-400 group-hover:text-gray-600" />
             )}
             {isGeneratingPdf ? "Wird erstellt..." : "Ergebnis als PDF herunterladen"}
           </button>

           <p className="text-[10px] text-gray-400 text-center leading-relaxed px-4">
             Hinweis: Diese Berechnung stellt eine unverbindliche Schätzung dar. Die tatsächliche Förderung hängt von der Prüfung durch die Bescheinigungsstelle ab.
           </p>
        </div>
      </div>

      {/* 
         HIDDEN PDF REPORT LAYOUT
         Optimized for A4 (794px x 1123px @ 96dpi)
         Compact design that fits up to 8 years on one page
      */}
      <div style={{ position: 'fixed', left: '-10000px', top: 0 }}>
        <div 
          id="pdf-report-content" 
          className="bg-white relative text-gray-900"
          style={{
            width: '794px',
            height: '1123px',
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            padding: '48px',
            display: 'block'
          }}
        >
          
          {/* Header with Logo and Date */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'flex-start',
            borderBottom: '1px solid #e5e7eb',
            paddingBottom: '24px',
            marginBottom: '32px'
          }}>
             <img 
                src="https://cdn.prod.website-files.com/62dd94c15863d25c813d73df/678fc4cd7f064e830bbba88d_Logo%20schwarz%20ohne%20Claim.svg" 
                alt="Banhoek Consulting" 
                style={{ height: '32px', width: 'auto' }}
                crossOrigin="anonymous"
             />
             <div style={{ textAlign: 'right' }}>
                 <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '4px', fontWeight: '600', letterSpacing: '0.05em' }}>
                   ERSTELLT AM
                 </div>
                 <div style={{ fontSize: '12px', fontWeight: '500', color: '#111827' }}>
                   {new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                 </div>
             </div>
          </div>

          {/* Hero Section - Main Result */}
          <div style={{ marginBottom: '32px' }}>
             <div style={{ 
               fontSize: '11px', 
               fontWeight: '700', 
               color: '#9ca3af', 
               marginBottom: '12px',
               letterSpacing: '0.1em'
             }}>
                GESCHÄTZTER FÖRDERANSPRUCH
             </div>
             <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '16px' }}>
                <h1 style={{ 
                  fontSize: '56px', 
                  fontWeight: '700', 
                  color: '#1e40af',
                  lineHeight: '1',
                  margin: '0'
                }}>
                    {formatCurrency(totalGrant)}
                </h1>
             </div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  backgroundColor: '#10b981'
                }}></div>
                <span style={{ fontSize: '13px', fontWeight: '500', color: '#111827' }}>
                  Steuerfreie Erstattung
                </span>
             </div>
          </div>

          {/* Key Metrics in Grid */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            gap: '16px',
            marginBottom: '32px',
            borderTop: '1px solid #f3f4f6',
            borderBottom: '1px solid #f3f4f6',
            paddingTop: '20px',
            paddingBottom: '20px'
          }}>
             <div>
                <div style={{ fontSize: '10px', fontWeight: '700', color: '#9ca3af', marginBottom: '6px', letterSpacing: '0.05em' }}>
                  UNTERNEHMENSGRÖSSE
                </div>
                <div style={{ fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                    {isKMU ? 'KMU' : 'Großunternehmen'}
                </div>
                <div style={{ fontSize: '10px', color: '#6b7280' }}>
                    Förderquote: {isKMU ? '35%' : '25%'} (ab 2025)
                </div>
             </div>
             <div>
                <div style={{ fontSize: '10px', fontWeight: '700', color: '#9ca3af', marginBottom: '6px', letterSpacing: '0.05em' }}>
                  ZEITRAUM
                </div>
                <div style={{ fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                    {configs.length} {configs.length === 1 ? 'Jahr' : 'Jahre'}
                </div>
                <div style={{ fontSize: '10px', color: '#6b7280' }}>
                    {Math.min(...results.map(r => r.year))} - {Math.max(...results.map(r => r.year))}
                </div>
             </div>
             <div>
                <div style={{ fontSize: '10px', fontWeight: '700', color: '#9ca3af', marginBottom: '6px', letterSpacing: '0.05em' }}>
                  BEMESSUNGSGRUNDLAGE
                </div>
                <div style={{ fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '4px' }}>
                    {formatCurrency(totalBase)}
                </div>
                <div style={{ fontSize: '10px', color: '#6b7280' }}>
                    Gesamtbasis über alle Jahre
                </div>
             </div>
          </div>

          {/* Compact Table */}
          <div style={{ marginBottom: '24px' }}>
             <div style={{ 
               fontSize: '10px', 
               fontWeight: '700', 
               color: '#9ca3af', 
               marginBottom: '16px',
               letterSpacing: '0.05em'
             }}>
                DETAILLIERTE JAHRESÜBERSICHT
             </div>
             
             <table style={{ 
               width: '100%', 
               borderCollapse: 'collapse',
               fontSize: '11px'
             }}>
                <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                        <th style={{ 
                          paddingBottom: '10px', 
                          fontSize: '9px', 
                          fontWeight: '700', 
                          color: '#6b7280',
                          textAlign: 'left',
                          letterSpacing: '0.05em'
                        }}>JAHR</th>
                        <th style={{ 
                          paddingBottom: '10px', 
                          fontSize: '9px', 
                          fontWeight: '700', 
                          color: '#6b7280',
                          textAlign: 'right',
                          letterSpacing: '0.05em'
                        }}>PERSONAL</th>
                        <th style={{ 
                          paddingBottom: '10px', 
                          fontSize: '9px', 
                          fontWeight: '700', 
                          color: '#6b7280',
                          textAlign: 'right',
                          letterSpacing: '0.05em'
                        }}>AUFTRÄGE</th>
                        <th style={{ 
                          paddingBottom: '10px', 
                          fontSize: '9px', 
                          fontWeight: '700', 
                          color: '#6b7280',
                          textAlign: 'right',
                          letterSpacing: '0.05em'
                        }}>INVESTITION</th>
                        <th style={{ 
                          paddingBottom: '10px', 
                          fontSize: '9px', 
                          fontWeight: '700', 
                          color: '#111827',
                          textAlign: 'right',
                          letterSpacing: '0.05em'
                        }}>ZULAGE</th>
                    </tr>
                </thead>
                <tbody>
                    {results.map((r, idx) => (
                        <tr key={r.year} style={{ 
                          borderBottom: idx < results.length - 1 ? '1px solid #f3f4f6' : 'none'
                        }}>
                            <td style={{ 
                              paddingTop: '8px', 
                              paddingBottom: '8px', 
                              fontWeight: '500', 
                              color: '#111827'
                            }}>
                              {r.year}
                            </td>
                            <td style={{ 
                              paddingTop: '8px', 
                              paddingBottom: '8px', 
                              textAlign: 'right', 
                              color: '#6b7280',
                              fontVariantNumeric: 'tabular-nums'
                            }}>
                              {formatCurrency(r.breakdown.personnelBase)}
                            </td>
                            <td style={{ 
                              paddingTop: '8px', 
                              paddingBottom: '8px', 
                              textAlign: 'right', 
                              color: '#6b7280',
                              fontVariantNumeric: 'tabular-nums'
                            }}>
                              {formatCurrency(r.breakdown.contractorBase)}
                            </td>
                            <td style={{ 
                              paddingTop: '8px', 
                              paddingBottom: '8px', 
                              textAlign: 'right', 
                              color: '#6b7280',
                              fontVariantNumeric: 'tabular-nums'
                            }}>
                              {formatCurrency(r.breakdown.equipmentBase)}
                            </td>
                            <td style={{ 
                              paddingTop: '8px', 
                              paddingBottom: '8px', 
                              textAlign: 'right', 
                              fontWeight: '600', 
                              color: '#1e40af',
                              fontSize: '12px',
                              fontVariantNumeric: 'tabular-nums'
                            }}>
                              {formatCurrency(r.grantAmount)}
                            </td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr style={{ borderTop: '2px solid #e5e7eb' }}>
                        <td style={{ 
                          paddingTop: '12px', 
                          fontWeight: '700', 
                          color: '#111827',
                          fontSize: '13px'
                        }}>
                          GESAMT
                        </td>
                        <td style={{ 
                          paddingTop: '12px', 
                          textAlign: 'right',
                          color: '#6b7280',
                          fontSize: '11px',
                          fontWeight: '500',
                          fontVariantNumeric: 'tabular-nums'
                        }}>
                          {formatCurrency(totalPersonnel)}
                        </td>
                        <td style={{ 
                          paddingTop: '12px', 
                          textAlign: 'right',
                          color: '#6b7280',
                          fontSize: '11px',
                          fontWeight: '500',
                          fontVariantNumeric: 'tabular-nums'
                        }}>
                          {formatCurrency(totalContractor)}
                        </td>
                        <td style={{ 
                          paddingTop: '12px', 
                          textAlign: 'right',
                          color: '#6b7280',
                          fontSize: '11px',
                          fontWeight: '500',
                          fontVariantNumeric: 'tabular-nums'
                        }}>
                          {formatCurrency(totalEquipment)}
                        </td>
                        <td style={{ 
                          paddingTop: '12px', 
                          textAlign: 'right', 
                          fontWeight: '700', 
                          color: '#111827',
                          fontSize: '20px',
                          fontVariantNumeric: 'tabular-nums'
                        }}>
                          {formatCurrency(totalGrant)}
                        </td>
                    </tr>
                </tfoot>
             </table>
          </div>

          {/* Summary Box */}
          <div style={{
            backgroundColor: '#f9fafb',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '24px'
          }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: '#6b7280', marginBottom: '10px', letterSpacing: '0.05em' }}>
              ZUSAMMENSETZUNG DER BEMESSUNGSGRUNDLAGE
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '9px', color: '#9ca3af', marginBottom: '4px' }}>Personalkosten</div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                  {formatCurrency(totalPersonnel)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '9px', color: '#9ca3af', marginBottom: '4px' }}>Auftragskosten</div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                  {formatCurrency(totalContractor)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '9px', color: '#9ca3af', marginBottom: '4px' }}>Investitionen</div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                  {formatCurrency(totalEquipment)}
                </div>
              </div>
            </div>
          </div>

          {/* Footer - positioned at bottom */}
          <div style={{
            position: 'absolute',
            bottom: '48px',
            left: '48px',
            right: '48px',
            borderTop: '1px solid #e5e7eb',
            paddingTop: '16px'
          }}>
             <div style={{ 
               display: 'flex', 
               justifyContent: 'space-between', 
               alignItems: 'flex-end',
               fontSize: '9px',
               color: '#9ca3af',
               lineHeight: '1.4'
             }}>
                <div style={{ width: '65%', textAlign: 'justify' }}>
                   <span style={{ fontWeight: '600', color: '#6b7280' }}>Haftungsausschluss: </span>
                   Diese Berechnung stellt eine unverbindliche Simulation dar. Die tatsächliche Förderhöhe wird durch die Bescheinigungsstelle Forschungszulage (BSFZ) und das zuständige Finanzamt festgesetzt. Alle Angaben ohne Gewähr.
                </div>
                <div style={{ textAlign: 'right' }}>
                   <span style={{ fontWeight: '700', color: '#111827', display: 'block', marginBottom: '4px', fontSize: '10px' }}>
                     Banhoek Consulting
                   </span>
                   <span style={{ color: '#6b7280' }}>www.banhoek-consulting.de</span>
                </div>
             </div>
          </div>

        </div>
      </div>

    </div>
  );
};