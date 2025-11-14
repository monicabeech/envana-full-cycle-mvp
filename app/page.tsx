'use client';
import React,{useState,useRef,useEffect} from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

//
// -----------------------------------------------------------------------------
// DATA MOCKS
// -----------------------------------------------------------------------------
const months=[{month:'Jan',captured:80000,stored:64000},{month:'Feb',captured:90000,stored:70000},{month:'Mar',captured:100000,stored:82000},{month:'Apr',captured:102000,stored:85000},{month:'May',captured:108000,stored:87000},{month:'Jun',captured:110000,stored:90000},{month:'Jul',captured:112000,stored:91500},{month:'Aug',captured:104000,stored:86000},{month:'Sep',captured:98000,stored:82000},{month:'Oct',captured:96000,stored:81000},{month:'Nov',captured:94000,stored:79000},{month:'Dec',captured:92000,stored:78000}];

const facilityAgg=[{label:'Capture Unit A',captured:620000,stored:500000},{label:'Capture Unit B',captured:630000,stored:500000}];

const kpis={
  captured:1250000,
  stored:1000000,
  eligible:980000,
  ratePerTon:120.85
};

const intensityData=[
  {ship:'CB-101',tons:75000,mmbtu:3800000,intensity:0.22},
  {ship:'CB-102',tons:74000,mmbtu:3900000,intensity:0.21},
  {ship:'CB-103',tons:76000,mmbtu:3850000,intensity:0.24},
  {ship:'CB-104',tons:77000,mmbtu:3900000,intensity:0.23}
];

const eumReadiness = 87;

const n=(x:number)=>x.toLocaleString();
const doll=(x:number)=>x.toLocaleString(undefined,{style:'currency',currency:'USD',maximumFractionDigits:0});

//
// CSV PARSER
//
function parseCsv(text: string): Record<string,string>[] {
  const lines = text.trim().split(/\r?\n/); if(!lines.length) return [];
  const headers = lines[0].split(',').map(h=>h.trim());
  return lines.slice(1).map(line=>{
    const cols=line.split(',').map(c=>c.trim());
    const row:Record<string,string>={};
    headers.forEach((h,i)=>row[h]=cols[i]??'');
    return row;
  });
}

//
// -----------------------------------------------------------------------------
// PAGE COMPONENT
// -----------------------------------------------------------------------------
export default function Page(){
  const [tab,setTab]=useState<'overview'|'ccs'|'intensity'|'compliance'>('overview');
  const [project,setProject]=useState('Coastal Bend LNG — CCS #1');

  const [viewMode,setViewMode]=useState<'month'|'facility'>('month');
  const [taxYearView,setTaxYearView]=useState<'calendar'|'tax'>('calendar');
  const [monthRows,setMonthRows]=useState(months);
  const [facilityRows,setFacilityRows]=useState(facilityAgg);

  const [toast,setToast]=useState<string|null>(null);
  const fileInputRef=useRef<HTMLInputElement|null>(null);

  const est=kpis.eligible*kpis.ratePerTon;

  // CCS KPI details state
  const [selectedKpi,setSelectedKpi] =
    useState<'captured'|'stored'|'eligible'|'value'>('captured');

  // Intensity calc detail state
  const [selectedShip,setSelectedShip] = useState<string|null>(null);

  // Dark mode toggle
  const [darkMode,setDarkMode] = useState(false);

  //
  // localStorage hydration
  //
  useEffect(()=>{
    if(typeof window==='undefined') return;
    try{
      const m = window.localStorage.getItem('fullcycle-monthRows');
      const f = window.localStorage.getItem('fullcycle-facilityRows');
      if(m) setMonthRows(JSON.parse(m));
      if(f) setFacilityRows(JSON.parse(f));
    }catch{}
  },[]);

  function showToast(msg:string){ setToast(msg); setTimeout(()=>setToast(null),2600); }

  function onClickAddData(){ fileInputRef.current?.click(); }

  function onCsvPicked(e: React.ChangeEvent<HTMLInputElement>){
    const file=e.target.files?.[0]; if(!file) return;
    const reader=new FileReader();

    reader.onload=()=>{
      try{
        const text=String(reader.result||'');
        const rows=parseCsv(text);
        const headers=Object.keys(rows[0]||{});

        if(headers.includes('month')&&headers.includes('captured')&&headers.includes('stored')){
          const parsed=rows.map(r=>({
            month:r.month,
            captured:Number(r.captured||0),
            stored:Number(r.stored||0)
          }));
          setMonthRows(parsed);
          setViewMode('month');
          window.localStorage.setItem('fullcycle-monthRows', JSON.stringify(parsed));
          showToast('Monthly data loaded');

        } else if(headers.includes('label')&&headers.includes('captured')&&headers.includes('stored')){
          const parsed=rows.map(r=>({
            label:r.label,
            captured:Number(r.captured||0),
            stored:Number(r.stored||0)
          }));
          setFacilityRows(parsed);
          setViewMode('facility');
          window.localStorage.setItem('fullcycle-facilityRows', JSON.stringify(parsed));
          showToast('Facility data loaded');

        } else {
          alert('CSV headers not recognized. Use month,captured,stored OR label,captured,stored');
        }
      } catch {
        alert('Failed to parse CSV');
      } finally {
        if(e.target) e.target.value='';
      }
    };

    reader.readAsText(file);
  }

  //
  // INTENSITY summary helpers
  //
  const avgIntensity =
    intensityData.reduce((sum,r)=>sum+r.intensity,0)/intensityData.length;

  const bestShip = intensityData.reduce(
    (best,r)=>r.intensity < best.intensity ? r : best,
    intensityData[0]
  );

  const selectedShipRow =
    selectedShip ? intensityData.find(r=>r.ship===selectedShip) || null : null;

  //
  // ---------------------------------------------------------------------------
  // UI RETURN
  // ---------------------------------------------------------------------------
  //
  return (
    <div
      className={
        `min-h-screen ${darkMode ? 'bg-slate-900 text-white' : 'bg-white text-envana-ink'}`
      }
    >
      <div className="max-w-7xl mx-auto px-6 py-4 space-y-6">

        {/* HEADER */}
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <Image src="/envana-logo.svg" width={120} height={36} alt="Envana"/>
            <div>
              <div className="text-2xl font-semibold">Full Cycle</div>
              <div className="inline-flex items-center rounded-full px-2 py-0.5 text-xs border border-envana-line">
                by Envana
              </div>
            </div>
          </div>

          {/* Dark mode toggle */}
          <button
            onClick={()=>setDarkMode(v=>!v)}
            className="text-xs border rounded-full px-3 py-1 flex items-center gap-1 bg-white/10 backdrop-blur"
          >
            <span className="inline-flex h-4 w-4 rounded-full border border-envana-line items-center justify-center text-[10px]">
              {darkMode ? '🌙' : '☀️'}
            </span>
            <span>{darkMode ? 'Dark mode' : 'Light mode'}</span>
          </button>
        </div>

        {/* TABS (controlled) */}
        <Tabs
          value={tab}
          onValueChange={(v)=>setTab(v as 'overview'|'ccs'|'intensity'|'compliance')}
        >
          <TabsList>
            <TabsTrigger value="overview" active={tab==='overview'} onClick={()=>setTab('overview')}>Overview</TabsTrigger>
            <TabsTrigger value="ccs" active={tab==='ccs'} onClick={()=>setTab('ccs')}>CCS</TabsTrigger>
            <TabsTrigger value="intensity" active={tab==='intensity'} onClick={()=>setTab('intensity')}>Emissions Intensity</TabsTrigger>
            <TabsTrigger value="compliance" active={tab==='compliance'} onClick={()=>setTab('compliance')}>Compliance</TabsTrigger>
          </TabsList>

          {/* --------------------------------------------------------------------
               OVERVIEW TAB
          -------------------------------------------------------------------- */}
          <TabsContent value="overview" active={tab==='overview'}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              {/* CCS Snapshot */}
              <Card>
                <CardContent>
                  <div className="text-sm font-semibold mb-1">CCS Snapshot</div>
                  <div className="text-xs text-gray-500 mb-3">
                    High-level view of capture, storage, and 45Q value.
                  </div>
                  <div className="space-y-1 text-sm">
                    <div>Captured (YTD): <span className="font-semibold">{n(kpis.captured)} t</span></div>
                    <div>Stored / Verified: <span className="font-semibold">{n(kpis.stored)} t</span></div>
                    <div>Estimated 45Q Value: <span className="font-semibold">{doll(est)}</span></div>
                  </div>
                  <div className="mt-4">
                    <Button onClick={()=>setTab('ccs')}>Go to CCS view</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Intensity Snapshot */}
              <Card>
                <CardContent>
                  <div className="text-sm font-semibold mb-1">Carbon Intensity Snapshot</div>
                  <div className="text-xs text-gray-500 mb-3">
                    Key insights from recent shiploads.
                  </div>
                  <div className="space-y-1 text-sm">
                    <div>Average intensity: <span className="font-semibold">{avgIntensity.toFixed(2)} tCO₂e/MMBtu</span></div>
                    <div>Best-performing cargo: <span className="font-semibold">{bestShip.ship}</span></div>
                    <div>Best intensity: <span className="font-semibold">{bestShip.intensity.toFixed(2)} tCO₂e/MMBtu</span></div>
                  </div>
                  <div className="mt-4">
                    <Button onClick={()=>setTab('intensity')}>Go to Intensity view</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Compliance Snapshot */}
              <Card>
                <CardContent>
                  <div className="text-sm font-semibold mb-1">Compliance Snapshot</div>
                  <div className="text-xs text-gray-500 mb-3">
                    EUMER readiness and key actions.
                  </div>
                  <div className="space-y-1 text-sm">
                    <div>EUMER readiness: <span className="font-semibold">{eumReadiness}%</span></div>
                    <div>Upcoming: <span className="font-semibold">LDAR survey due soon</span></div>
                    <div>MRV status: <span className="font-semibold">Approved</span></div>
                  </div>
                  <div className="mt-4">
                    <Button onClick={()=>setTab('compliance')}>Go to Compliance view</Button>
                  </div>
                </CardContent>
              </Card>

            </div>
          </TabsContent>

          {/* --------------------------------------------------------------------
               CCS TAB
          -------------------------------------------------------------------- */}
          <TabsContent value="ccs" active={tab==='ccs'}>
            <Card>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium">CCS Project</label>
                    <select className="w-full border rounded-xl p-2 mt-1" value={project} onChange={e=>setProject(e.target.value)}>
                      <option>Coastal Bend LNG — CCS #1</option>
                      <option>Coastal Bend LNG — CCS #2 (Saline)</option>
                      <option>Demo DAC — Geologic</option>
                    </select>
                    <p className="text-xs text-muted-foreground mt-2">45Q + NVCM/VCM context shown here.</p>
                  </div>

                  <div className="text-sm text-muted-foreground">
                    <div className="font-medium mb-1">Markets & Credits</div>
                    <div><span className="font-medium">45Q: </span>${kpis.ratePerTon.toFixed(2)}/t (geologic)</div>
                    <div><span className="font-medium">NVCM / VCMs: </span>Eligible for voluntary claims; attach methodology & verifier.</div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <Button variant="outline" className="w-full">Add CCS Project</Button>
                    <Button className="w-full" onClick={onClickAddData}>Add Data</Button>

                    <a className="text-sm underline text-envana-ink" href="/templates/ccs_monthly.csv" download>
                      Download template (monthly)
                    </a>
                    <a className="text-sm underline text-envana-ink" href="/templates/ccs_facility.csv" download>
                      Download template (facility)
                    </a>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <span className="text-sm">View:</span>
                  <button onClick={()=>setViewMode('month')} className={`tab ${viewMode==='month'?'tab-active':''}`}>Month level</button>
                  <button onClick={()=>setViewMode('facility')} className={`tab ${viewMode==='facility'?'tab-active':''}`}>Facility level</button>

                  <div className="ml-auto text-sm flex items-center gap-2">
                    <span>Grouping:</span>
                    <button onClick={()=>setTaxYearView('calendar')} className={`tab ${taxYearView==='calendar'?'tab-active':''}`}>Calendar year</button>
                    <button onClick={()=>setTaxYearView('tax')} className={`tab ${taxYearView==='tax'?'tab-active':''}`}>Tax year</button>
                  </div>
                </div>

                <input ref={fileInputRef} type="file" accept=".csv,text/csv" onChange={onCsvPicked} className="hidden" />
              </CardContent>
            </Card>

            {/* CLICKABLE KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">

              <Card
                onClick={()=>setSelectedKpi('captured')}
                className={
                  `cursor-pointer transition transform hover:-translate-y-0.5 hover:shadow-lg border ${
                    selectedKpi==='captured' ? 'border-black shadow-md' : 'border-transparent'
                  }`
                }
              >
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-xs uppercase text-gray-500">CO₂ Captured (YTD)</div>
                    <div className="inline-flex items-center justify-center h-5 w-5 rounded-full border text-[10px] text-gray-500 bg-white/70">
                      i
                    </div>
                  </div>
                  <div className="text-3xl font-bold mt-2">{n(kpis.captured)} t</div>
                </CardContent>
              </Card>

              <Card
                onClick={()=>setSelectedKpi('stored')}
                className={
                  `cursor-pointer transition transform hover:-translate-y-0.5 hover:shadow-lg border ${
                    selectedKpi==='stored' ? 'border-black shadow-md' : 'border-transparent'
                  }`
                }
              >
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-xs uppercase text-gray-500">CO₂ Stored / Verified</div>
                    <div className="inline-flex items-center justify-center h-5 w-5 rounded-full border text-[10px] text-gray-500 bg-white/70">
                      i
                    </div>
                  </div>
                  <div className="text-3xl font-bold mt-2">{n(kpis.stored)} t</div>
                </CardContent>
              </Card>

              <Card
                onClick={()=>setSelectedKpi('eligible')}
                className={
                  `cursor-pointer transition transform hover:-translate-y-0.5 hover:shadow-lg border ${
                    selectedKpi==='eligible' ? 'border-black shadow-md' : 'border-transparent'
                  }`
                }
              >
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-xs uppercase text-gray-500">Eligible for 45Q</div>
                    <div className="inline-flex items-center justify-center h-5 w-5 rounded-full border text-[10px] text-gray-500 bg-white/70">
                      i
                    </div>
                  </div>
                  <div className="text-3xl font-bold mt-2">{n(kpis.eligible)} t</div>
                  <div className="text-xs text-gray-500 mt-1">(based on verified storage)</div>
                </CardContent>
              </Card>

              <Card
                onClick={()=>setSelectedKpi('value')}
                className={
                  `cursor-pointer transition transform hover:-translate-y-0.5 hover:shadow-lg border ${
                    selectedKpi==='value' ? 'border-black shadow-md' : 'border-transparent'
                  }`
                }
              >
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-xs uppercase text-gray-500">Estimated Credit Value</div>
                    <div className="inline-flex items-center justify-center h-5 w-5 rounded-full border text-[10px] text-gray-500 bg-white/70">
                      i
                    </div>
                  </div>
                  <div className="text-3xl font-bold mt-2">{doll(est)}</div>
                  <div className="text-xs text-gray-500 mt-1">@ ${kpis.ratePerTon.toFixed(2)}/t</div>
                </CardContent>
              </Card>

            </div>

            {/* KPI DETAIL PANEL (with slide/fade animation) */}
            <Card className="mt-4 overflow-hidden">
              <CardContent>
                <div className="text-base font-semibold mb-2">KPI Details</div>

                <div key={selectedKpi} className="animate-slide-fade text-sm space-y-2">
                  {selectedKpi === 'captured' && (
                    <>
                      <div className="font-medium">CO₂ Captured (YTD)</div>
                      <div>
                        Total capture = sum of absorber flow meters, amine unit logs, and monitoring well balances.
                      </div>
                      <ul className="text-xs list-disc pl-5">
                        <li>Capture Unit A — {n(620000)} t (absorber + monitoring wells)</li>
                        <li>Capture Unit B — {n(630000)} t (process meters + stack sensors)</li>
                      </ul>
                    </>
                  )}

                  {selectedKpi === 'stored' && (
                    <>
                      <div className="font-medium">CO₂ Stored / Verified</div>
                      <div>
                        Represents injected CO₂ that satisfies reservoir integrity, plume stability, and MRV criteria.
                      </div>
                      <div className="text-xs text-gray-500">
                        Inputs: injection volumes, reservoir pressure trends, plume mapping, and MRV approvals.
                      </div>
                    </>
                  )}

                  {selectedKpi === 'eligible' && (
                    <>
                      <div className="font-medium">Eligible for 45Q</div>
                      <div>Eligible tons = verified storage – excluded volumes.</div>
                      <ul className="text-xs list-disc pl-5">
                        <li>Start from stored CO₂</li>
                        <li>Minus non-eligible facilities / sinks</li>
                        <li>Result: {n(kpis.eligible)} t eligible</li>
                      </ul>
                    </>
                  )}

                  {selectedKpi === 'value' && (
                    <>
                      <div className="font-medium">Estimated Credit Value</div>
                      <div>
                        {n(kpis.eligible)} t × ${kpis.ratePerTon.toFixed(2)} =
                        <span className="font-semibold"> {doll(est)}</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        Illustrative pre-tax estimate based on current statutory rate.
                      </div>
                    </>
                  )}
                </div>

              </CardContent>
            </Card>

            {/* CHART */}
            <Card className="mt-4">
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-base font-semibold">
                    {viewMode==='month' ? 'Capture vs Storage — Monthly' : 'Capture vs Storage — Facility Aggregates'}
                  </div>
                  <div className="text-xs text-gray-500">
                    {taxYearView==='tax' ? 'Grouped by tax year' : 'Calendar year'}
                  </div>
                </div>

                <div className="w-full h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={viewMode==='month' ? monthRows : facilityRows}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey={viewMode==='month'?'month':'label'} />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="captured" name="Captured (t)" />
                      <Line type="monotone" dataKey="stored" name="Stored (t)" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

              </CardContent>
            </Card>

            {/* FILING TRACKER */}
            <Card className="mt-4">
              <CardContent>
                <div className="text-base font-semibold mb-2">Compliance & Filing Tracker</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 text-sm">
                    <label className="flex items-center gap-2"><input type="checkbox" defaultChecked/> Registered under 45Q</label>
                    <label className="flex items-center gap-2"><input type="checkbox"/> MRV plan submitted</label>
                    <label className="flex items-center gap-2"><input type="checkbox"/> EPA Subpart RR reporting</label>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="font-medium">Attachments</div>
                    <div className="flex gap-2">
                      <Button variant="outline">Upload file</Button>
                      <input className="hidden" type="file"/>
                    </div>

                    <div className="text-xs text-gray-500">Describe the attached file</div>
                    <input className="w-full border rounded-xl p-2 text-sm" placeholder="e.g., MRV_Plan_Approved_2025.pdf — EPA approval letter"/>

                    <ul className="list-disc pl-5">
                      <li>MRV_Plan_Approved_2025.pdf — EPA approval letter</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* --------------------------------------------------------------------
               INTENSITY TAB
          -------------------------------------------------------------------- */}
          <TabsContent value="intensity" active={tab==='intensity'}>
            <Card>
              <CardContent>
                <div className="text-base font-semibold mb-3">Carbon Intensity by Shipload</div>

                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr className="text-left">
                        <th>Shipload ID</th>
                        <th>Volume (MMBtu)</th>
                        <th>tCO₂e Total</th>
                        <th>Intensity (t/MMBtu)</th>
                        <th>Benchmark (0.25)</th>
                        <th>Financial Upside ($)</th>
                        <th>Calculation (Catalyst)</th>
                      </tr>
                    </thead>

                    <tbody>
                      {intensityData.map((d,i)=>(
                        <tr key={i}>
                          <td>{d.ship}</td>
                          <td>{d.mmbtu.toLocaleString()}</td>
                          <td>{d.tons.toLocaleString()}</td>
                          <td>{d.intensity.toFixed(2)}</td>
                          <td>{d.intensity<=0.25?'✅ Below':'⚠️ Above'}</td>
                          <td>{((0.25-d.intensity)*1000).toFixed(2)}</td>
                          <td>
                            <button
                              className="text-xs underline text-envana-ink"
                              onClick={()=>setSelectedShip(d.ship)}
                            >
                              View calc
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Calc detail */}
                {selectedShipRow && (
                  <Card className="mt-4">
                    <CardContent>
                      <div className="text-sm font-semibold mb-1">
                        Calculation details — {selectedShipRow.ship}
                      </div>
                      <div className="text-xs text-gray-500 mb-2">
                        From Catalyst calculation (mock).
                      </div>

                      <div className="text-sm">
                        Intensity = <code>tCO₂e / MMBtu</code>
                      </div>
                      <div className="text-sm mt-1">
                        = {selectedShipRow.tons.toLocaleString()} ÷ {selectedShipRow.mmbtu.toLocaleString()}
                      </div>
                      <div className="text-sm mt-1 font-semibold">
                        = {selectedShipRow.intensity.toFixed(4)} tCO₂e/MMBtu
                      </div>
                    </CardContent>
                  </Card>
                )}

              </CardContent>
            </Card>

            <Card className="mt-4">
              <CardContent>
                <div className="text-base font-semibold mb-3">Intensity Trend</div>

                <div className="w-full h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={intensityData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="ship" />
                      <YAxis domain={[0.18,0.3]} />
                      <Tooltip />
                      <Line type="monotone" dataKey="intensity" name="tCO₂e/MMBtu" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

          </TabsContent>

          {/* --------------------------------------------------------------------
               COMPLIANCE TAB
          -------------------------------------------------------------------- */}
          <TabsContent value="compliance" active={tab==='compliance'}>
            <Card>
              <CardContent>
                <div className="flex items-center justify-between mb-3">
                  <div className="text-base font-semibold">Compliance — EUMER</div>
                  <div className="text-sm flex items-center gap-2">
                    <span>Standard:</span>
                    <select className="border rounded-xl p-1.5 text-sm">
                      <option>EUMER</option>
                      <option disabled>OGMP 2.0 (coming)</option>
                      <option disabled>Japan GHG (coming)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="border">
                    <CardContent>
                      <div className="text-sm font-semibold">EUMER Readiness</div>
                      <Progress value={eumReadiness}/>
                      <div className="text-xs mt-1">{eumReadiness}% compliant</div>
                    </CardContent>
                  </Card>
                </div>

                <div className="overflow-x-auto mt-4">
                  <table className="table">
                    <thead>
                      <tr className="text-left">
                        <th>Requirement</th>
                        <th>Status</th>
                        <th>Evidence</th>
                        <th>Owner</th>
                        <th>Next Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      <tr>
                        <td>Continuous methane monitoring (Art. 12)</td>
                        <td>✅ Compliant</td>
                        <td>Sensor Data CSV</td>
                        <td>Ops Team</td>
                        <td>—</td>
                      </tr>
                      <tr>
                        <td>Annual LDAR survey</td>
                        <td>⚠️ Due Soon</td>
                        <td>—</td>
                        <td>HSE</td>
                        <td>Schedule contractor visit</td>
                      </tr>
                      <tr>
                        <td>MRV plan approval (EPA Subpart RR)</td>
                        <td>✅ Compliant</td>
                        <td>EPA PDF</td>
                        <td>Env Mgr</td>
                        <td>—</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>

        {/* TOAST */}
        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-xl px-4 py-2 bg-black text-white text-sm shadow-xl">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
