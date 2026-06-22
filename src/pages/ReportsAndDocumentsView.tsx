export default function ReportsAndDocumentsView() {
  return (
    <section>
      <h2>Reports and Documents</h2>
      <div className="grid">
        <div>
          <h3>Patient Lab Reports</h3>
          <button>Download PDF</button>
        </div>
        <div>
          <h3>Doctor Uploads</h3>
          <input type="file" multiple />
        </div>
        <div>
          <h3>Secure Preview</h3>
          <div className="preview">Preview Area</div>
        </div>
      </div>
    </section>
  );
}
