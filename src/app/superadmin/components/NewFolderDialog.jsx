import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../../../components/ui/select";
export default function NewFolderDialog({ open, onOpenChange, onSave, hierarchies = [], setHierarchies }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [hierarchy, setHierarchy] = useState(hierarchies[0] || "");
  const [showNewHierarchyInput, setShowNewHierarchyInput] = useState(false);
  const [newHierarchy, setNewHierarchy] = useState("");
  const handleHierarchyChange = (value) => {
    if (value === "__new__") {
      setShowNewHierarchyInput(true);
    } else {
      setHierarchy(value);
      setShowNewHierarchyInput(false);
    }
  };
  const handleAddNewHierarchy = () => {
    const trimmed = newHierarchy.trim();
    if (trimmed && !hierarchies.includes(trimmed)) {
      setHierarchies([...hierarchies, trimmed]);
      setHierarchy(trimmed);
      setShowNewHierarchyInput(false);
      setNewHierarchy("");
    }
  };
  const handleSave = () => {
    onSave({ name, description, hierarchy });
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-xl p-8 max-w-md bg-white shadow-xl border border-slate-200">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
            <span className="inline-block bg-blue-100 text-blue-600 rounded-full px-2 py-0.5 text-xs font-semibold">New</span>
            Folder
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-6 mt-2">
          <div className="flex flex-col gap-1">
            <label className="block text-sm font-semibold text-slate-700 mb-1">Name <span className="text-red-500">*</span></label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="Enter folder name" className="focus:ring-2 focus:ring-blue-400" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
            <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" className="focus:ring-2 focus:ring-blue-400" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="block text-sm font-semibold text-slate-700 mb-1">Select hierarchy</label>
            <Select value={hierarchy} onValueChange={handleHierarchyChange}>
              <SelectTrigger className="focus:ring-2 focus:ring-blue-400">
                <SelectValue placeholder="Select hierarchy" />
              </SelectTrigger>
              <SelectContent>
                {hierarchies.map((h) => (
                  <SelectItem key={h} value={h}>{h}</SelectItem>
                ))}
                <SelectItem value="__new__">Create new hierarchy…</SelectItem>
              </SelectContent>
            </Select>
            {showNewHierarchyInput && (
              <div className="mt-3 flex gap-2 items-center">
                <Input
                  value={newHierarchy}
                  onChange={e => setNewHierarchy(e.target.value)}
                  placeholder="Enter new hierarchy"
                  autoFocus
                  className="flex-1 focus:ring-2 focus:ring-blue-400"
                />
                <Button type="button" onClick={handleAddNewHierarchy} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md">Add</Button>
              </div>
            )}
          </div>
        </div>
        <DialogFooter className="mt-8 flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="px-6">Cancel</Button>
          <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white px-6">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}