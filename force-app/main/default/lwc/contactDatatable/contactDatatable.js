import { LightningElement } from 'lwc';
import getContacts from '@salesforce/apex/ContactDatatableController.getContacts';
import getContactsCount from '@salesforce/apex/ContactDatatableController.getContactsCount';
import updateContacts from '@salesforce/apex/ContactDatatableController.updateContacts';

const constants = {
    PUBLIC_RELATIONS: 'Public Relations'
};

export default class ContactDatatable extends LightningElement {

    // * Table Columns
    contactColumns = [
        {
            label: 'Name',
            fieldName: 'ContactURL',
            type: 'url',
            typeAttributes: {
                label: {
                    fieldName: 'Name'
                },
                target: '_blank',
                tooltip: 'View Contact!'
            },
            sortable: true,
            hideDefaultActions: true,
            editable: true
        },
        {
            label: 'Account Name',
            fieldName: 'AccountURL',
            type: 'url',
            typeAttributes: {
                label: {
                    fieldName: 'AccountName'
                },
                target: '_blank',
                tooltip: 'View Account!'
            },
            sortable: true,
            hideDefaultActions: true,
            editable: true
        },
        {
            label: 'Phone',
            fieldName: 'Phone',
            type: 'phone',
            sortable: true,
            hideDefaultActions: true,
            editable: true
        },
        {
            label: 'Email',
            fieldName: 'Email',
            type: 'email',
            sortable: true,
            hideDefaultActions: true,
            editable: true
        },
        {
            label: 'Lead Source',
            fieldName: 'LeadSource',
            sortable: true,
            hideDefaultActions: true,
            actions: [
                { label: 'All', checked: true, name: 'all' },
                { label: 'Web', checked: false, name: 'web' },
                { label: 'Phone Inquiry', checked: false, name: 'phone_inquiry' },
                { label: 'Partner Referral', checked: false, name: 'partner_referral' },
                { label: 'Purchased List', checked: false, name: 'purchased_list' },
                { label: 'Other', checked: false, name: 'other' },
                { label: 'External Referral', checked: false, name: 'external_referral'},
                { label: 'Partner', checked: false, name: 'partner' },
                { label: 'Public Relations', checked: false, name: 'public_relations' },
                { label: 'Trade Show', checked: false, name: 'trade_show' },
                { label: 'Word of mouth', checked: false, name: 'word_of_mouth' }
            ],
            editable: true,
            type: 'picklist',
            typeAttributes: {
                name: 'LeadSource',
                placeholder: 'Lead Source',
                readOnly: true,
                options: [
                    { label: 'Web', value: 'Web' },
                    { label: 'Phone Inquiry', value: 'Phone Inquiry' },
                    { label: 'Partner Referral', value: 'Partner Referral' },
                    { label: 'Purchased List', value: 'Purchased List' },
                    { label: 'Other', value: 'Other' },
                    { label: 'External Referral', value: 'External Referral'},
                    { label: 'Partner', value: 'Partner' },
                    { label: 'Public Relations', value: 'Public Relations' },
                    { label: 'Trade Show', value: 'Trade Show' },
                    { label: 'Word of mouth', value: 'Word of mouth' }
                ],
                recordId: {
                    fieldName: 'Id'
                },
                selected: {
                    fieldName: 'selected'
                },
                numberOfRecordsSelected: {
                    fieldName: 'numberOfRecordsSelected'
                },
                variant: 'label-hidden',
                label: 'Lead Source'
            },
            cellAttributes: {
                class: {
                    fieldName: 'editCellCSS'
                }
            }
        },
        {
            label: 'Street',
            fieldName: 'street',
            sortable: true,
            hideDefaultActions: true,
            editable: true
        },
        {
            label: 'City',
            fieldName: 'city',
            sortable: true,
            hideDefaultActions: true,
            editable: true
        },
        {
            label: 'State',
            fieldName: 'state',
            sortable: true,
            hideDefaultActions: true,
            editable: true
        },
        {
            label: 'Country',
            fieldName: 'country',
            sortable: true,
            hideDefaultActions: true,
            editable: true
        },
        {
            label: 'PostalCode',
            fieldName: 'postalCode',
            sortable: true,
            hideDefaultActions: true,
            editable: true
        },
        {
            type: 'action',
            typeAttributes: {
                rowActions: this.getRowActions,
                menuAlignment: 'auto'
            }
        }
    ];

    // * Table Data
    contacts = [];
    selectedRows = [];
    recordsLimit = 10;
    totalRecordsCount = 0;
    recordsFilter = {};
    enableInfiniteLoading = true;
    isLoading = false;
    draftValues = [];
    errors = {};

    // * Sorting Attributes
    sortedBy = 'Name';
    sortedDirection = 'asc';
    defaultSortDirection = 'asc';

    // * This method will calculate row actions based on the row data and pass them in the callback method
    getRowActions(row, doneCallback) {

        // * Table row actions
        let rowActions = [
            {
                label: 'View',
                name: 'view',
                iconName: 'action:preview'
            },
            {
                label: 'Edit',
                name: 'edit',
                iconName: 'action:edit'
            }
        ];

        // * Provide delete option only when Lead Source is not equal to Public Relations
        if(row['LeadSource'] != constants.PUBLIC_RELATIONS) {
            rowActions.push({
                label: 'Delete',
                name: 'delete',
                iconName: 'action:delete'
            });
        }

        // * Simulating apex callout
        setTimeout(() => {
            // * Pass the row actions to the table once they're ready
            doneCallback(rowActions);
        }, 1000);
    }

    // * This method will be called when the component is inserted in the DOM
    connectedCallback() {
        // * Updating total records count and querying contacts
        this.updateTotalRecordsCount();
    }

    // * This method will be called when a row action button is clicked
    handleRowAction(event) {
        const actionName = event.detail?.action?.name;
        const row = event.detail?.row;
        console.log('Record Details: ');
        console.log(JSON.stringify(row));
        switch (actionName) {
            case 'view':
                console.log('You clicked on View!');
                break;
            case 'edit':
                console.log('You clicked on Edit!');
                break;
            case 'delete':
                console.log('You clicked on Delete!');
                break;
            default:
                break;
        }
    }

    // * This method is used to sort records
    sortBy(field, reverse, primer) {
        const key = primer
        ? function (x) {
            return primer(field, x);
        }
        : function (x) {
            return x[field];
        };
        return function (a, b) {
            a = key(a);
            b = key(b);
            // * Handling undefined values
            if(a === b) {
                return 0;
            } else if(a === undefined) {
                return reverse * -1;
            } else if(b === undefined) {
                return reverse * 1;
            }
            return reverse * ((a > b) - (b > a));
        };
    }

    // * Helper method for sortBy method
    primer(field, record) {
        let returnValue;
        switch (field) {
            case 'ContactURL':
                returnValue = record['Name'];
                break;
            case 'AccountURL':
                returnValue = record['AccountName'];
                break;
            default:
                returnValue = record[field];
                break;
        }
        return returnValue;
    }

    // * This method will be called whenever a table header is clicked for sorting
    handleSort(event) {
        console.log(JSON.stringify(event.detail));
        const { fieldName: sortedBy, sortDirection: sortedDirection } = event.detail;
        const clonedContacts = [...this.contacts];
        clonedContacts.sort(this.sortBy(sortedBy, sortedDirection === 'asc' ? 1 : -1, this.primer));
        this.contacts = clonedContacts;
        this.sortedBy = sortedBy;
        this.sortedDirection = sortedDirection;
    }

    // * This method will be called when a header action is clicked
    handleHeaderAction(event) {
        console.log(JSON.stringify(event.detail));
        const { action, columnDefinition } = event.detail;
        const contactColumns = this.contactColumns;
        const actions = contactColumns.find(contactColumn => contactColumn.fieldName === columnDefinition.fieldName)?.actions;
        if(actions) {
            actions.forEach(currentAction => {
                currentAction.checked = currentAction.name === action.name;
            });
            this.contactColumns = [...contactColumns];
            if(action.name === 'all') {
                delete this.recordsFilter[columnDefinition.fieldName];
            } else {
                this.recordsFilter[columnDefinition.fieldName] = action.label;
            }
            this.updateTotalRecordsCount();
        }
    }

    // * This method will be called when a table row is selected
    handleRowSelection(event) {
        console.log(JSON.stringify(event.detail));
        this.selectedRows = event.detail.selectedRows.map(row => row.Id);
        this.updateSelectedRecords();
    }

    /*
    *   This method is used to load more contacts
    *   as the user scroll to the last record in the datatable
    */
    loadContacts() {
        console.log('querying contacts...');
        if(this.contacts.length < this.totalRecordsCount) {
            this.queryContacts();
        } else {
            this.enableInfiniteLoading = false;
        }
    }

    /*
    *   This method is used to update total records count according to the filters applied.
    *   It'll also call queryContacts() to query records
    */
    updateTotalRecordsCount() {
        const that = this;
        getContactsCount({
            recordsFilter: this.recordsFilter
        })
        .then(count => {
            that.totalRecordsCount = count;
            that.queryContacts(true);
        })
        .catch(error => console.log(error))
        .then(() => that.enableInfiniteLoading = true);
    }

    // * This method is used to query contacts based on the limit, offset and filters applied by the user
    queryContacts(overrideContacts) {
        const that = this;
        this.isLoading = true;
        // * Querying contacts
        getContacts({
            queryLimit: this.recordsLimit,
            queryOffset: overrideContacts ? 0 : this.contacts.length,
            recordsFilter: this.recordsFilter
        })
        .then(contacts => {
            contacts.forEach(contact => {
                contact.ContactURL = '/' + contact.Id;
                contact.AccountURL = '/' + contact.Account?.Id;
                contact.AccountName = contact.Account?.Name;
                contact.street = contact.MailingAddress?.street;
                contact.city = contact.MailingAddress?.city;
                contact.state = contact.MailingAddress?.state;
                contact.country = contact.MailingAddress?.country;
                contact.postalCode = contact.MailingAddress?.postalCode;
            });
            console.log(contacts);
            const selectRows = that.contacts.length === 0;
            if(overrideContacts) {
                that.contacts = contacts;
            } else {
                that.contacts = that.contacts.concat(contacts);
            }
            // * Selecting first 3 rows only
            if(selectRows) {
                that.selectedRows = contacts.slice(0,3).map(contact => contact.Id);
            }
            this.updateSelectedRecords();
        })
        .catch(error => console.log(error))
        .then(() => {
            that.isLoading = false;
        });
    }

    // * This method will be called when inline editing is cancelled
    handleCancel(event) {
        console.log(JSON.stringify(event.detail));
        this.draftValues = [];
        this.resetEditCellCSS();
    }

    /*
    *   This method will be called when a single or
    *   multiple cells are updated in the datatable
    */
    handleCellUpdate(event) {
        let draftValues = this.draftValues;
        let currentDraftValues = event.detail.draftValues;
        const contacts = this.contacts;
        if(event.detail.updateSelectedRecords) {
            const dt = this.template.querySelector('c-lib-datatable');
            const selectedRows = dt.getSelectedRows();
            currentDraftValues = selectedRows.map(row => {
                let currentRecord = structuredClone(currentDraftValues[0]);
                currentRecord.Id = row.Id;
                return currentRecord;
            });
        }
        for(let currentDraftValue of currentDraftValues) {
            if(currentDraftValue.hasOwnProperty('LeadSource')) {
                const contactIndex = contacts.findIndex(contact => contact.Id === currentDraftValue.Id);
                if((contactIndex > -1) && !contacts[contactIndex].hasOwnProperty('editCellCSS')) {
                    contacts[contactIndex].editCellCSS = 'slds-cell-edit slds-is-edited';
                }
            }
        }
        draftValues = draftValues.map(draftValue => {
            let currentDraftValueIndex = currentDraftValues.findIndex(currentDraftValue => currentDraftValue.Id === draftValue.Id);
            if(currentDraftValueIndex > -1) {
                const newDraftValue = {
                    ...draftValue,
                    ...currentDraftValues[currentDraftValueIndex]
                };
                currentDraftValues.splice(currentDraftValueIndex, 1);
                return newDraftValue;
            } else {
                return draftValue;
            }
        });
        draftValues = draftValues.concat(currentDraftValues);
        this.draftValues = draftValues;
    }

    /*
    *   This method will be called when save button is clicked
    *   during inline editing in the datatable
    */
    handleSave(event) {
        console.log(JSON.stringify(event.detail));
        if(this.validateRecords()) {
            // * Save updated contacts to salesforce
            const draftContacts = this.draftValues;
            console.log(draftContacts);
            const updatedContacts = draftContacts.map(draftContact => {
                return {
                    ...draftContact,
                    ...{
                        MailingStreet: draftContact.street,
                        MailingCity: draftContact.city,
                        MailingState: draftContact.state,
                        MailingCountry: draftContact.country,
                        MailingPostalCode: draftContact.postalCode
                    }
                }
            });
            console.log(updatedContacts);
            updateContacts({
                contacts: updatedContacts
            })
            .then(() => {
                let contacts = this.contacts;
                this.draftValues.forEach(draftValue => {
                    let contactId = contacts.findIndex(contact => contact.Id == draftValue.Id);
                    contacts[contactId] = {...contacts[contactId], ...draftValue};
                });
                this.contacts = [...contacts];
                this.draftValues = [];
                this.resetEditCellCSS();
                this.contactColumns = [...this.contactColumns];
            })
            .catch(error => console.log(error));
        }
    }

    /*
    *   This method will be called when inline editing is triggered
    *   from a separate event outside the datatable
    */
    triggerInlineEdit() {
        const dt = this.template.querySelector('c-lib-datatable');
        dt.openInlineEdit();
    }

    /*
    *   This method will reset field edit CSS for all records
    */
    resetEditCellCSS() {
        const contacts = this.contacts;
        contacts.forEach(contact => delete contact.editCellCSS);
    }

    /*
    *   This method is used to mark records as selected
    */
    updateSelectedRecords() {
        const numberOfRecordsSelected = this.selectedRows.length;
        this.contacts.forEach(contact => {
            if(this.selectedRows.find(selectedRowId => selectedRowId === contact.Id)) {
                contact.selected = true;
            } else {
                contact.selected = false;
            }
            contact.numberOfRecordsSelected = numberOfRecordsSelected;
        });
        this.contacts = [...this.contacts];
    }

    /*
    *   This method is used to validate lightning datatable records when save button is clicked
    */
    validateRecords() {
        let fieldsToCheck = [{
            key: 'Email',
            message: 'Please enter a valid email'
        },
        {
            key: 'Phone',
            message: 'Please enter a valid phone number'
        }];
        const errorRows = this.draftValues.reduce((currentErrorRows, draftContact) => {
            let errorBody = {
                title: '',
                messages: [],
                fieldNames: []
            };
            fieldsToCheck.forEach(field => {
                if(draftContact[field.key] === '') {
                    errorBody.messages.push(field.message);
                    errorBody.fieldNames.push(field.key);
                }
            });
            if(errorBody.fieldNames.length) {
                errorBody.title = 'We found ' + errorBody.fieldNames.length + ' errors.';
                return { ...currentErrorRows, [draftContact.Id]: errorBody };
            } else {
                return currentErrorRows;
            }
        }, {});
        if(Object.keys(errorRows).length) {
            let tableError  = {
                title: 'Your entry cannot be saved. Fix the errors and try again.',
                messages: []
            };
            tableError.messages.push('Please fix these fields: ' + Object.values(errorRows).reduce((fields, errorBody) => [...fields, ...errorBody.fieldNames].filter((currentField, index, fields) => fields.indexOf(currentField) === index), []).join(', '));
            this.errors = {
                rows: errorRows,
                table: tableError
            };
            return false;
        }
        this.errors = {};
        return true;
    }

    /*
    *   This method will be called when table column is resized
    */
    handleResize(event) {
        console.log(JSON.parse(JSON.stringify(event.detail)));
    }
}