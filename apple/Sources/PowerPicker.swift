import UIKit
import CoreBluetooth

// Keep peripheral identifiers in memory for this sheet and an explicit
// reconnect. No scan results are placed in a saved profile or a QA report.
final class PowerPicker: UITableViewController, UIAdaptivePresentationControllerDelegate {
    private var items = [(CBPeripheral, String)]()
    var select: ((CBPeripheral?, String) -> Void)?
    private let ko: Bool
    init(ko: Bool) {
        self.ko = ko
        super.init(style:.insetGrouped)
        title = ko ? "파워미터 또는 트레이너" : "Power meter or trainer"
        navigationItem.leftBarButtonItem = UIBarButtonItem(barButtonSystemItem:.cancel,target:self,action:#selector(cancel))
    }
    required init?(coder: NSCoder) { fatalError("Programmatic sheet") }
    @objc private func cancel() { complete(nil,"") }
    func presentationControllerDidDismiss(_ presentationController: UIPresentationController) { cancel() }
    private func complete(_ target: CBPeripheral?, _ name: String) {
        let fn = select
        select = nil
        fn?(target,name)
    }
    func offer(_ p: CBPeripheral, name: String?) {
        guard !items.contains(where:{$0.0.identifier == p.identifier}) else { return }
        let n = name?.trimmingCharacters(in:.whitespacesAndNewlines) ?? ""
        items.append((p,n.isEmpty ? (ko ? "사이클링 센서" : "Cycling sensor") : String(n.prefix(64))))
        tableView.reloadData()
    }
    override func tableView(_ tableView: UITableView, numberOfRowsInSection section: Int) -> Int { items.count }
    override func tableView(_ tableView: UITableView, titleForHeaderInSection section: Int) -> String? {
        ko ? "주변 기기 검색 중" : "Searching nearby"
    }
    override func tableView(_ tableView: UITableView, titleForFooterInSection section: Int) -> String? {
        ko ? "페달을 돌려 기기를 깨우세요. 연결 후 기본 설정은 측정 전용입니다." :
            "Pedal to wake your device. New connections start in read-only mode."
    }
    override func tableView(_ tableView: UITableView, cellForRowAt indexPath: IndexPath) -> UITableViewCell {
        let cell = UITableViewCell(style:.default,reuseIdentifier:nil)
        var label = cell.defaultContentConfiguration()
        label.text = items[indexPath.row].1
        label.image = UIImage(systemName:"bicycle")
        cell.contentConfiguration = label
        cell.accessoryType = .disclosureIndicator
        return cell
    }
    override func tableView(_ tableView: UITableView, didSelectRowAt indexPath: IndexPath) {
        let row = items[indexPath.row]
        complete(row.0,row.1)
    }
}
