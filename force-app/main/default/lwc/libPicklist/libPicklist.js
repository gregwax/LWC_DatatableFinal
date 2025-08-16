import { api, LightningElement } from 'lwc';

export default class LibPicklist extends LightningElement {

    @api recordId;
    @api name = '';
    @api label = '';
    @api placeholder = '';
    @api options = [];
    @api readOnly = false;
    @api selected = false;
    @api numberOfRecordsSelected = 0;
    @api variant = 'standard';

    updateSelectedRecords = false;
    picklistValue = '';
    oldValue;

    /*
    *   Getter method for lib picklist value
    */
    @api get value() {
        return this.picklistValue;
    }

    /*
    *   Setter method for lib picklist value
    */
    set value(newValue) {
        this.picklistValue = newValue;
        this.oldValue = newValue;
    }

    /*
    *   Getter method to identify if we need to show checkbox to update selected records
    */
    get showCheckboxToUpdateSelectedRecords() {
        return this.selected && (this.numberOfRecordsSelected > 1);
    }

    /*
    *   Getter method to return label of update selected items checkbox
    */
    get checkboxLabel() {
        return 'Update ' + this.numberOfRecordsSelected + ' selected items';
    }

    /*
    *   Getter method to return popover body css classes
    */
    get popoverBodyStyle() {
        let style = 'slds-popover__body';
        if(!this.showCheckboxToUpdateSelectedRecords) {
            style += ' zeroPadding';
        }
        return style;
    }

    /*
    *   Getter method to return popover section css classes
    */
    get popoverSectionStyle() {
        let style = 'slds-popover slds-popover_prompt slds-popover_prompt_bottom-right';
        if(this.showCheckboxToUpdateSelectedRecords) {
            style += ' bottomPopover';
        } else {
            style += ' inlinePopover';
        }
        return style;
    }

    /*
    *   This method will be called when the picklist value is updated
    */
    handleChange(event) {
        this.picklistValue = event.detail.value;
        const submitButton = this.template.querySelector('.picklistFormSubmitButton');
        if(submitButton) {
            submitButton.click();
        }
    }

    /*
    *   This method is used to make the picklist editable on click of edit button
    */
    makePicklistEditable() {
        this.readOnly = false;
        const that = this;
        setTimeout(() => {
            const combobox = that.template.querySelector('lightning-combobox');
            combobox.focus();
        }, 100);
    }

    /*
    *   This method is used to make the picklist read only when the user clicks outside of picklist
    */
    makePicklistReadOnly(event) {
        const relatedTarget = event.relatedTarget?.name || event.relatedTarget?.getAttribute('name') || event.relatedTarget?.getAttribute('data-name');
        if(
            !(
                relatedTarget && (
                    (relatedTarget === this.name) ||
                    (relatedTarget === 'updateMultipleRecords') ||
                    (relatedTarget === 'picklistContainer') ||
                    (relatedTarget === 'cancelPopoverButton') ||
                    (relatedTarget === 'savePopoverButton')
                )
            )
        ) {
            this.readOnly = true;
            if(this.showCheckboxToUpdateSelectedRecords && event.srcElement?.name !== 'savePopoverButton') {
                this.picklistValue = this.oldValue;
            } else if((this.oldValue!==this.picklistValue) || this.updateSelectedRecords) {
                this.fireCellChangeEvent();
            }
            this.updateSelectedRecords = false;
        }
    }

    /*
    *   This method is used to notify datatable to update selected records in the same column with current value
    */
    handleUpdateSelectedRecords(event) {
        this.updateSelectedRecords = event.target.checked;
    }

    /*
    *   This method is used to cancel updates in picklist value
    */
    cancelUpdates() {
        this.readOnly = true;
    }

    /*
    *   This method is used to submit changes in picklist value
    */
    handleSubmit(event) {
        event.preventDefault();
        this.readOnly = true;
    }

    /*
    *   This method is used to fire "cellchange" event when a picklist value is updated
    *   or if the checkbox to update selected records is checked
    */
    fireCellChangeEvent() {
        const detail = {
            draftValues: [
                {
                    [this.name]: this.picklistValue,
                    Id: this.recordId
                }
            ],
            updateSelectedRecords: this.updateSelectedRecords
        };
        this.dispatchEvent(new CustomEvent('cellchange', {
            bubbles: true,
            composed: true,
            cancelable: true,
            detail: detail
        }));
    }
}