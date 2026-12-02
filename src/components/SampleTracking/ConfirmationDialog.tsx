import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { LoadingSpinner } from "./LoadingSpinner";

// Add this to your ConfirmationDialog.tsx file
interface ConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestNote: string;
  setRequestNote: (note: string) => void;
  onConfirm: () => void;
  isLoading?: boolean; // Add this prop
}

export function ConfirmationDialog({
  open,
  onOpenChange,
  requestNote,
  setRequestNote,
  onConfirm,
  isLoading = false, // Add default value
}: ConfirmationDialogProps) {
  // Inside the component, update your confirm button to show loading state:
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Request</DialogTitle>
          <DialogDescription>
            Are you sure you want to send this request?
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <Label htmlFor="request-note" className="text-sm font-medium">
            Add a note (optional)
          </Label>
          <Textarea
            id="request-note"
            value={requestNote}
            onChange={(e) => setRequestNote(e.target.value)}
            placeholder="Enter any additional information..."
            className="mt-2"
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isLoading}
            className="relative"
          >
            {isLoading ? (
              <>
                <span className="opacity-0">Confirm</span>

              </>
            ) : (
              "Confirm"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}