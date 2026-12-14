import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from "@nextui-org/react";
import { ReactNode } from "react";
import Button from "@/components/ui/Button";

interface PropTypes {
    isOpen: boolean;
    title: string;
    children: ReactNode;
    confirmLabel?: string;
    danger?: boolean;
    isLoading?: boolean;
    onConfirm: () => void;
    onClose: () => void;
}

const ConfirmModal = (props: PropTypes) => {
    const { isOpen, title, children, confirmLabel = "Ya, lanjutkan", danger = false, isLoading = false, onConfirm, onClose } = props;
    return (
        <Modal isOpen={isOpen} onClose={onClose} placement="center" isDismissable={!isLoading} hideCloseButton={isLoading}>
            <ModalContent className="border-2 border-ink">
                <ModalHeader className="font-display text-lg">{title}</ModalHeader>
                <ModalBody className="text-sm text-[#5C5045]">{children}</ModalBody>
                <ModalFooter>
                    <Button calm variant="secondary" onPress={onClose} isDisabled={isLoading}>
                        Batal
                    </Button>
                    <Button calm variant={danger ? "danger" : "primary"} onPress={onConfirm} isLoading={isLoading}>
                        {confirmLabel}
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};

export default ConfirmModal;
