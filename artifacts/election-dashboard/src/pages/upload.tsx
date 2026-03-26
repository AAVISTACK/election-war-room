import { useState, useCallback } from "react";
import { useUploadCsv, useMapAndImportColumns } from "@workspace/api-client-react";
import { Card, Button, Select, Badge } from "@/components/ui";
import { UploadCloud, FileType, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { useToast } from "@/hooks/use-toast";

type Step = "SELECT" | "MAPPING" | "SUCCESS";

export default function Upload() {
  const [step, setStep] = useState<Step>("SELECT");
  const [file, setFile] = useState<File | null>(null);
  const [dataType, setDataType] = useState<"constituencies" | "candidates" | "booth_data">("constituencies");
  
  const [uploadData, setUploadData] = useState<any>(null);
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const [importResult, setImportResult] = useState<any>(null);

  const { toast } = useToast();
  const uploadMut = useUploadCsv();
  const importMut = useMapAndImportColumns();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) setFile(acceptedFiles[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'], 'application/vnd.ms-excel': ['.csv'] },
    maxFiles: 1
  });

  const handleUpload = () => {
    if (!file) return;
    
    uploadMut.mutate({ data: { file, dataType } }, {
      onSuccess: (res) => {
        setUploadData(res);
        setMappings(res.suggestedMappings);
        setStep("MAPPING");
      },
      onError: (err: any) => {
        toast({ title: "Upload Failed", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleImport = () => {
    if (!uploadData) return;
    
    importMut.mutate({ data: { 
      uploadId: uploadData.uploadId, 
      dataType, 
      columnMappings: mappings 
    }}, {
      onSuccess: (res) => {
        setImportResult(res);
        setStep("SUCCESS");
        toast({ title: "Ingestion Complete", description: "Data successfully merged into neural net." });
      },
      onError: (err: any) => {
        toast({ title: "Import Failed", description: err.message, variant: "destructive" });
      }
    });
  };

  const reset = () => {
    setStep("SELECT");
    setFile(null);
    setUploadData(null);
    setImportResult(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-display text-white text-glow-primary">Data Ingestion Core</h2>
        <p className="text-muted-foreground font-mono tracking-[0.2em] mt-1">SECURE UPLOAD PROTOCOL</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-4 mb-8">
        <StepIndicator active={step === "SELECT"} completed={step !== "SELECT"} num={1} label="FILE SELECT" />
        <div className={`h-1 flex-1 rounded-full ${step !== "SELECT" ? "bg-primary shadow-[0_0_10px_rgba(0,212,255,0.8)]" : "bg-white/10"}`} />
        <StepIndicator active={step === "MAPPING"} completed={step === "SUCCESS"} num={2} label="SCHEMA MAP" />
        <div className={`h-1 flex-1 rounded-full ${step === "SUCCESS" ? "bg-primary shadow-[0_0_10px_rgba(0,212,255,0.8)]" : "bg-white/10"}`} />
        <StepIndicator active={step === "SUCCESS"} completed={step === "SUCCESS"} num={3} label="MERGE" />
      </div>

      {step === "SELECT" && (
        <Card className="p-8">
          <div className="space-y-6">
            <div>
              <label className="text-sm font-mono text-muted-foreground mb-2 block">TARGET ENTITY</label>
              <Select value={dataType} onChange={(e) => setDataType(e.target.value as any)} className="max-w-xs">
                <option value="constituencies">Constituencies Matrix</option>
                <option value="candidates">Candidate Roster</option>
                <option value="booth_data">Booth Level Telemetry</option>
              </Select>
            </div>

            <div 
              {...getRootProps()} 
              className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer ${
                isDragActive ? "border-primary bg-primary/10" : "border-white/20 hover:border-white/40 hover:bg-white/5"
              } ${file ? "bg-white/5" : ""}`}
            >
              <input {...getInputProps()} />
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 border border-white/10">
                {file ? <FileType className="w-8 h-8 text-primary" /> : <UploadCloud className="w-8 h-8 text-muted-foreground" />}
              </div>
              {file ? (
                <>
                  <p className="text-xl font-display text-white">{file.name}</p>
                  <p className="text-sm text-muted-foreground mt-2 font-mono">{(file.size / 1024).toFixed(1)} KB • READY FOR UPLOAD</p>
                </>
              ) : (
                <>
                  <p className="text-lg font-display text-white mb-2">DRAG SECURE FILE HERE OR CLICK TO BROWSE</p>
                  <p className="text-sm text-muted-foreground font-mono">SUPPORTED FORMAT: CSV</p>
                </>
              )}
            </div>

            <div className="flex justify-end pt-4">
              <Button onClick={handleUpload} disabled={!file || uploadMut.isPending} isLoading={uploadMut.isPending} size="lg">
                INITIALIZE UPLOAD <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </Card>
      )}

      {step === "MAPPING" && uploadData && (
        <Card className="p-0 overflow-hidden">
          <div className="p-6 border-b border-white/10 flex justify-between items-center bg-primary/5">
            <div>
              <h3 className="font-display text-xl text-white">Schema Resolution</h3>
              <p className="text-sm text-muted-foreground font-mono">{uploadData.rowCount} ROWS DETECTED</p>
            </div>
            <Badge variant="info">AI AUT0-MAPPED</Badge>
          </div>
          
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 font-mono text-sm text-muted-foreground pb-2 border-b border-white/10">
              <div>INCOMING COLUMN (CSV)</div>
              <div>SYSTEM TARGET FIELD</div>
            </div>
            
            {uploadData.columns.map((col: string) => (
              <div key={col} className="grid grid-cols-2 gap-4 items-center">
                <div className="p-3 bg-black/30 rounded-lg border border-white/10 text-white font-mono text-sm overflow-hidden text-ellipsis whitespace-nowrap">
                  {col}
                </div>
                <Select 
                  value={mappings[col] || ""} 
                  onChange={(e) => setMappings(m => ({ ...m, [col]: e.target.value }))}
                >
                  <option value="">-- Ignore Column --</option>
                  <option value="name">name</option>
                  <option value="state">state</option>
                  <option value="district">district</option>
                  <option value="party">party</option>
                  <option value="votesReceived">votesReceived</option>
                  <option value="voteSharePercent">voteSharePercent</option>
                  <option value="isWinner">isWinner</option>
                  {/* Note: Normally these options would be dynamic based on dataType */}
                </Select>
              </div>
            ))}
          </div>

          <div className="p-6 border-t border-white/10 bg-black/20 flex justify-between items-center">
            <Button variant="ghost" onClick={reset}>CANCEL</Button>
            <Button onClick={handleImport} isLoading={importMut.isPending} size="lg">
              EXECUTE MERGE <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </Card>
      )}

      {step === "SUCCESS" && importResult && (
        <Card className="p-12 text-center flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
            <CheckCircle2 className="w-12 h-12 text-emerald-400" />
          </div>
          <h2 className="text-3xl font-display text-white mb-2">INGESTION SUCCESSFUL</h2>
          <p className="text-muted-foreground font-mono mb-8">NEURAL NET UPDATED WITH NEW TELEMETRY</p>
          
          <div className="flex gap-8 mb-10">
            <div className="text-center">
              <p className="text-4xl font-display text-emerald-400">{importResult.importedRows}</p>
              <p className="text-xs text-muted-foreground font-mono mt-1">ROWS IMPORTED</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-display text-amber-400">{importResult.skippedRows}</p>
              <p className="text-xs text-muted-foreground font-mono mt-1">ROWS SKIPPED</p>
            </div>
          </div>

          <Button onClick={reset} variant="outline" size="lg">PROCESS ANOTHER FILE</Button>
        </Card>
      )}
    </div>
  );
}

function StepIndicator({ active, completed, num, label }: { active: boolean, completed: boolean, num: number, label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-display text-lg transition-all duration-500 border-2 ${
        completed ? "bg-primary border-primary text-white shadow-[0_0_15px_rgba(0,212,255,0.6)]" : 
        active ? "bg-primary/20 border-primary text-primary shadow-[0_0_15px_rgba(0,212,255,0.3)]" : 
        "bg-transparent border-white/20 text-white/30"
      }`}>
        {completed ? <CheckCircle2 className="w-5 h-5" /> : num}
      </div>
      <span className={`text-xs font-mono tracking-widest ${active || completed ? "text-white" : "text-muted-foreground"}`}>{label}</span>
    </div>
  );
}
